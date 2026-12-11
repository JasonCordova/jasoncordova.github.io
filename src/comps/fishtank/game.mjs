export const WATERLINE = 0.25;
// Give the fishing rod room above the water, keeping at least half
// of a short screen available for the game.
export const SURFACE_MIN_HEIGHT = 300;
export const SURFACE_MAX_FRACTION = 0.5;
export const HOOK_X = 0.5;
export const JELLYFISH_SPAWN_CHANCE = 0.4;
export const INITIAL_HEALTH = 3;
export const BAIT_SIZE = 60;
export const HOOK_SIZE = 50;
export const HOOK_EYE_Y = 0.10;
export const HOOK_BAIT_Y = 0.78;

// Pixels below the hook's highest position (inside the blue water) that
// count as reeled in. Increase this to collect fish and reload bait sooner.
export const REEL_IN_MARGIN = 24;

// Artwork offsets in pixels: positive X moves right, negative Y moves up.
// Caught fish offsets adjust their normal hanging position below the hook.
export const CAUGHT_FISH_OFFSET_X = 0;
export const CAUGHT_FISH_OFFSET_Y = -15;
export const BAIT_OFFSET_X = 0;
export const BAIT_OFFSET_Y = 0;

export const FISH_COUNT = 10;
export const HAT_TYPES = ['cap', 'helmet', 'sunglasses', 'tophat'];

// Spawn tuning: probabilities are 0–1; speed is tank widths per second;
// size is a multiplier; depth is a fraction of tank height; delays are seconds.
export const REGULAR_FISH_CHANCE = 0.5;
export const RIGHT_MOVING_CHANCE = 0.5;
export const HAT_CHANCE = 0.5;
export const FISH_SPEED_MIN = 0.075;
export const FISH_SPEED_MAX = 0.18;
export const FISH_SIZE_MIN = 0.75;
export const FISH_SIZE_MAX = 1.25;
export const FISH_DEPTH_MIN = 0.38;
export const FISH_DEPTH_MAX = 0.82;
export const SPAWN_DELAY_MIN = 0.5;
export const SPAWN_DELAY_MAX = 2.5;
export const INITIAL_SPAWN_STAGGER = 0.9;
export const INITIAL_SPAWN_DELAY_SCALE = 0.25;
const EDGE_MARGIN = 0.2;

function randomBetween(random, min, max) {
    return min + random() * (max - min);
}

// Roll traits only when spawning outside the tank. Each crossing keeps its
// speed, size, depth, direction, and outfit until that creature leaves.
function createSpawn(random) {
    const jellyfish = random() < JELLYFISH_SPAWN_CHANCE;
    const type = random() < REGULAR_FISH_CHANCE ? 'regular' : 'tropical';
    const direction = random() < RIGHT_MOVING_CHANCE ? 1 : -1;
    const speed = randomBetween(random, FISH_SPEED_MIN, FISH_SPEED_MAX);
    const size = randomBetween(random, FISH_SIZE_MIN, FISH_SIZE_MAX);
    const y = randomBetween(random, FISH_DEPTH_MIN, FISH_DEPTH_MAX);
    const wearsHat = random() < HAT_CHANCE;
    const hatChoice = HAT_TYPES[Math.floor(random() * HAT_TYPES.length)];
    const entryDelay = randomBetween(random, SPAWN_DELAY_MIN, SPAWN_DELAY_MAX);
    const hat = !jellyfish && wearsHat ? hatChoice : null;
    const points = jellyfish ? 0 : (type === 'tropical' ? 2 : 1) + (hat ? 2 : 0);
    return {
        jellyfish, type, direction, speed, size, y, hat, points, entryDelay,
        x: direction === 1 ? -EDGE_MARGIN : 1 + EDGE_MARGIN,
        stung: false, cooldown: 0,
    };
}

function respawnFish(fish, game) {
    Object.assign(fish, createSpawn(game.random));
    fish.pass += 1;
}

export function createGame({ random = Math.random } = {}) {
    return {
        random,
        fish: Array.from({ length: FISH_COUNT }, (_, id) => {
            const fish = createSpawn(random);
            return { ...fish, id, entryDelay: id * INITIAL_SPAWN_STAGGER + fish.entryDelay * INITIAL_SPAWN_DELAY_SCALE, pass: 0 };
        }),
        hook: { x: HOOK_X, y: 0.52 }, target: { x: HOOK_X, y: 0.52 },
        caught: null, baitReady: true, score: 0, count: 0, health: INITIAL_HEALTH, elapsed: 0, reeling: false,
        width: 1000, height: 500, fishSize: 68,
    };
}

export function getWaterline(game) {
    return Math.max(WATERLINE, Math.min(SURFACE_MAX_FRACTION, SURFACE_MIN_HEIGHT / game.height));
}

// Preserve each spawn's relative swimming depth when the surface grows.
export function getFishY(game, fish) {
    const waterline = getWaterline(game);
    return waterline + (fish.y - WATERLINE) * (1 - waterline) / (1 - WATERLINE);
}

export function getReelLimit(game) {
    return getWaterline(game) + Math.max(BAIT_SIZE / 2 - BAIT_OFFSET_Y, HOOK_SIZE * HOOK_BAIT_Y) / game.height;
}

export function aimHook(game, y) {
    game.target.x = HOOK_X;
    game.target.y = Math.max(getReelLimit(game), Math.min(0.9, y));
}

function distanceToSegment(px, py, ax, ay, bx, by) {
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}

// Positions are relative to the pond; collision distances use pixels so small
// screens stay forgiving. A swept hook catches fish even on quick pointer moves.
export function advanceGame(game, seconds, playing, keys = new Set()) {
    if (game.health <= 0) return null;
    const dt = Math.min(seconds, 0.05);
    game.elapsed += dt;
    const previous = { ...game.hook };
    if (playing) {
        const dy = Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp'));
        if (dy) aimHook(game, game.target.y + dy * dt * 0.65);
        if (game.reeling) aimHook(game, game.target.y - dt * 0.85);
        game.hook.x = HOOK_X;
        game.hook.y = game.target.y;
    }
    for (const fish of game.fish) {
        if (fish.id === game.caught) continue;
        fish.cooldown = Math.max(0, fish.cooldown - dt);
        fish.entryDelay = Math.max(0, fish.entryDelay - dt);
        if (fish.entryDelay > 0) continue;
        fish.x += fish.direction * fish.speed * dt;
        // A fish finishes its entire crossing before a new pass begins offscreen.
        if ((fish.direction === 1 && fish.x > 1 + EDGE_MARGIN)
            || (fish.direction === -1 && fish.x < -EDGE_MARGIN)) respawnFish(fish, game);
    }
    if (!playing) return null;
    const reelInY = getReelLimit(game) + REEL_IN_MARGIN / game.height;
    // Jellyfish replace a normal spawn, keeping the creature count capped at five.
    // Only the tip and its movement can sting; the rope above it is harmless.
    for (const fish of game.fish) {
        if (!fish.jellyfish || fish.stung || fish.entryDelay > 0) continue;
        const size = game.fishSize * fish.size;
        const radiusX = size * 0.35 + 1;
        const radiusY = size * 0.45;
        const tipDistance = distanceToSegment(
            fish.x * game.width / radiusX, getFishY(game, fish) * game.height / radiusY,
            previous.x * game.width / radiusX, previous.y * game.height / radiusY,
            game.hook.x * game.width / radiusX, game.hook.y * game.height / radiusY,
        );
        if (tipDistance > 1) continue;
        fish.stung = true;
        if (game.caught !== null) {
            respawnFish(game.fish[game.caught], game);
            game.caught = null;
        }
        game.baitReady = false;
        game.health = Math.max(0, game.health - 1);
        if (game.health === 0) game.reeling = false;
        return { type: game.health === 0 ? 'game-over' : 'stung', health: game.health };
    }
    if (game.caught !== null) {
        if (game.hook.y > reelInY) return null;
        const fish = game.fish[game.caught];
        const points = fish.points;
        game.score += points;
        game.count += 1;
        respawnFish(fish, game);
        fish.cooldown = 1.2;
        game.caught = null;
        game.baitReady = true;
        game.reeling = false;
        return { type: 'scored', points, score: game.score, count: game.count };
    }
    if (!game.baitReady) {
        if (game.hook.y > reelInY) return null;
        game.baitReady = true;
        game.reeling = false;
        return { type: 'baited' };
    }
    if (game.hook.y <= Math.max(reelInY, getReelLimit(game) + BAIT_SIZE / (2 * game.height))) return null;
    for (const fish of game.fish) {
        if (fish.jellyfish || fish.entryDelay > 0 || fish.cooldown > 0) continue;
        const distance = distanceToSegment(
            fish.x * game.width, getFishY(game, fish) * game.height,
            previous.x * game.width, previous.y * game.height,
            game.hook.x * game.width, game.hook.y * game.height,
        );
        if (distance < game.fishSize * fish.size * 0.48) {
            game.caught = fish.id;
            game.baitReady = false;
            return { type: 'caught', points: fish.points };
        }
    }
    return null;
}
