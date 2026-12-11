'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import FishSprite from '../../assets/fish.webp';
import TropicalFishSprite from '../../assets/tropical_fish.webp';
import JellyfishSprite from '../../assets/jellyfish.webp';
import FishCap from '../../assets/hats/fish_cap.webp';
import FishHelmet from '../../assets/hats/fish_helmet.webp';
import FishSunglasses from '../../assets/hats/fish_sunglasses.webp';
import FishTophat from '../../assets/hats/fish_tophat.webp';
import TropicalCap from '../../assets/hats/tropical_fish_cap.webp';
import TropicalHelmet from '../../assets/hats/tropical_fish_helmet.webp';
import TropicalSunglasses from '../../assets/hats/tropical_fish_sunglasses.webp';
import TropicalTophat from '../../assets/hats/tropical_fish_tophat.webp';
import Coral from '../../assets/coral.webp';
import Ham from '../../assets/ham.webp';
import HookSprite from '../../assets/hook.webp';
import Statue from '../../assets/statue.webp';
import FishingRod from '../../assets/fishing-rod.webp';
import { advanceGame, aimHook, BAIT_OFFSET_X, BAIT_OFFSET_Y, BAIT_SIZE, CAUGHT_FISH_OFFSET_X, CAUGHT_FISH_OFFSET_Y, createGame, FISH_COUNT, getFishY, getReelLimit, getWaterline, HOOK_BAIT_Y, HOOK_EYE_Y, HOOK_SIZE, INITIAL_HEALTH, SURFACE_MIN_HEIGHT } from './game.mjs';
import '../fish/index.css';
import './index.css';

const initialHud = () => ({ score: 0, count: 0, health: INITIAL_HEALTH, caught: false, baitReady: true, points: 0 });
const fishHats = {
    regular: { cap: FishCap, helmet: FishHelmet, sunglasses: FishSunglasses, tophat: FishTophat },
    tropical: { cap: TropicalCap, helmet: TropicalHelmet, sunglasses: TropicalSunglasses, tophat: TropicalTophat },
};

export default function FishTank({ fishTankRef }) {
    const pondRef = useRef(null);
    const lineRef = useRef(null);
    const drawnLineRef = useRef('');
    const hookRef = useRef(null);
    const drawnHookRef = useRef('');
    const baitRef = useRef(null);
    const drawnBaitRef = useRef({});
    const fishRefs = useRef([]);
    const rotatorRefs = useRef([]);
    const gameRef = useRef(null);
    const keysRef = useRef(new Set());
    const drawnRef = useRef([]);
    const pondRectRef = useRef(null);
    const updateActivityRef = useRef(null);
    const playingRef = useRef(true);
    const biteRef = useRef(null);
    const scoreAudioRef = useRef(null);
    const restartButtonRef = useRef(null);
    const previousModeRef = useRef('playing');
    const restartRequestedRef = useRef(false);
    const [mode, setMode] = useState('playing');
    const [hud, setHud] = useState(initialHud);
    const [scoreGain, setScoreGain] = useState(null);
    const [healthLoss, setHealthLoss] = useState(null);
    const scoreGainIdRef = useRef(0);
    const [fishAppearances, setFishAppearances] = useState(() => Array.from({ length: FISH_COUNT }, (_, id) => ({
        id, type: 'regular', size: 1, direction: 1, hat: null,
    })));

    const paint = useCallback(() => {
        const game = gameRef.current;
        if (!game) return;
        const { hook } = game;
        const tipY = hook.y * game.height;
        const lineTop = getWaterline(game) * game.height;
        const hookEyeY = tipY - HOOK_SIZE * (HOOK_BAIT_Y - HOOK_EYE_Y);
        const lineTransform = `translate3d(-1px, ${lineTop.toFixed(2)}px, 0) scaleY(${(hookEyeY - lineTop).toFixed(2)})`;
        if (drawnLineRef.current !== lineTransform) {
            lineRef.current.style.transform = lineTransform;
            drawnLineRef.current = lineTransform;
        }
        const hookTransform = `translate3d(${-HOOK_SIZE / 2}px, ${(tipY - HOOK_SIZE * HOOK_BAIT_Y).toFixed(2)}px, 0)`;
        if (drawnHookRef.current !== hookTransform) {
            hookRef.current.style.transform = hookTransform;
            drawnHookRef.current = hookTransform;
        }
        const baitHalf = BAIT_SIZE / 2;
        const baitTransform = `translate3d(${-baitHalf + BAIT_OFFSET_X}px, ${(tipY - baitHalf + BAIT_OFFSET_Y).toFixed(2)}px, 0)`;
        if (drawnBaitRef.current.position !== baitTransform) {
            baitRef.current.style.transform = baitTransform;
            drawnBaitRef.current.position = baitTransform;
        }
        const baitEaten = !game.baitReady;
        if (drawnBaitRef.current.eaten !== baitEaten) {
            baitRef.current.hidden = baitEaten;
            drawnBaitRef.current.eaten = baitEaten;
        }
        let appearancesChanged = false;
        game.fish.forEach((fish, id) => {
            const element = fishRefs.current[id];
            if (!element) return;
            const caught = id === game.caught;
            const drawn = drawnRef.current[id] || (drawnRef.current[id] = {});
            if (drawn.pass !== fish.pass) {
                drawn.pass = fish.pass;
                appearancesChanged = true;
            }
            const size = game.fishSize * fish.size;
            const x = caught ? hook.x * game.width + CAUGHT_FISH_OFFSET_X : fish.x * game.width;
            const visible = caught || (x + size * 0.75 >= 0 && x - size * 0.75 <= game.width);
            if (drawn.jellyfish !== fish.jellyfish) {
                element.dataset.jellyfish = String(fish.jellyfish);
                drawn.jellyfish = fish.jellyfish;
            }
            if (drawn.stung !== fish.stung) {
                element.dataset.stung = String(fish.stung);
                drawn.stung = fish.stung;
            }
            if (drawn.visible !== visible) {
                element.dataset.visible = String(visible);
                drawn.visible = visible;
            }
            if (drawn.caught !== caught) {
                element.dataset.caught = String(caught);
                drawn.caught = caught;
            }
            if (!visible) return;
            const y = caught ? tipY + size * 0.4 + CAUGHT_FISH_OFFSET_Y : getFishY(game, fish) * game.height;
            const position = `translate3d(${(x - size / 2).toFixed(2)}px, ${(y - size / 2).toFixed(2)}px, 0)`;
            if (drawn.position !== position) {
                element.style.transform = position;
                drawn.position = position;
            }
            // A horizontal mirror preserves an upward rotation from either side.
            const rotation = `scaleX(${fish.direction}) rotate(${caught ? -90 : 0}deg)`;
            if (fish.jellyfish) return;
            if (drawn.rotation !== rotation) {
                rotatorRefs.current[id].style.transform = rotation;
                drawn.rotation = rotation;
            }
        });
        // React only updates artwork on a new spawn; per-frame motion stays imperative.
        if (appearancesChanged) setFishAppearances(game.fish.map(({ id, type, size, direction, hat }) => ({ id, type, size, direction, hat })));
    }, []);

    const changeMode = useCallback((next, focus = true) => {
        if (next === 'playing' && gameRef.current?.health === 0) return;
        playingRef.current = next === 'playing';
        keysRef.current.clear();
        setMode(next);
        updateActivityRef.current?.();
        if (next === 'playing' && focus) pondRef.current.focus({ preventScroll: true });
    }, []);

    const restart = useCallback((focus = true) => {
        const oldGame = gameRef.current;
        if (!oldGame) return;
        restartRequestedRef.current = false;
        gameRef.current = { ...createGame(), width: oldGame.width, height: oldGame.height, fishSize: oldGame.fishSize };
        aimHook(gameRef.current, gameRef.current.target.y);
        gameRef.current.hook.y = gameRef.current.target.y;
        drawnRef.current = [];
        setHud(initialHud());
        setScoreGain(null);
        setHealthLoss(null);
        paint();
        changeMode('playing', focus);
    }, [paint, changeMode]);

    const requestRestart = useCallback(() => {
        if (gameRef.current?.health === 0) {
            if (restartRequestedRef.current) return;
            restartRequestedRef.current = true;
            changeMode('restarting', false);
        } else restart();
    }, [restart, changeMode]);

    useEffect(() => {
        gameRef.current = createGame();
        const pond = pondRef.current;
        const resize = new ResizeObserver(([entry]) => {
            const game = gameRef.current;
            pondRectRef.current = null;
            game.width = entry.contentRect.width;
            game.height = entry.contentRect.height;
            game.fishSize = Math.max(68, Math.min(124, game.height * (game.width < 700 ? 0.095 : 0.12)));
            aimHook(game, game.target.y);
            game.hook.y = Math.max(getReelLimit(game), game.hook.y);
            pond.style.setProperty('--fish-size', `${game.fishSize}px`);
            pond.parentElement.style.setProperty('--fishing-surface-height', `${getWaterline(game) * game.height}px`);
            paint();
        });
        resize.observe(pond);
        const invalidateRect = () => { pondRectRef.current = null; };
        window.addEventListener('scroll', invalidateRect, { passive: true });
        let visible = false;
        let frame = 0;
        let previous = 0;
        const playSound = ref => {
            if (!ref.current) return;
            ref.current.currentTime = 0;
            ref.current.volume = 0.3;
            ref.current.play().catch(() => {});
        };
        const tick = time => {
            const dt = previous ? (time - previous) / 1000 : 0;
            previous = time;
            if (playingRef.current) {
                const event = advanceGame(gameRef.current, dt, playingRef.current, keysRef.current);
                if (event?.type === 'caught') {
                    setHud(current => ({ ...current, caught: true, baitReady: false, points: event.points }));
                    playSound(biteRef);
                } else if (event?.type === 'scored') {
                    setHud(current => ({ ...current, score: event.score, count: event.count, caught: false, baitReady: true, points: event.points }));
                    setScoreGain({ id: ++scoreGainIdRef.current, points: event.points });
                    playSound(scoreAudioRef);
                } else if (event?.type === 'stung' || event?.type === 'game-over') {
                    setHud(current => ({ ...current, health: event.health, caught: false, baitReady: false, points: 0 }));
                    setHealthLoss(++scoreGainIdRef.current);
                    playSound(biteRef);
                    if (event.type === 'game-over') {
                        changeMode('game-over');
                    }
                } else if (event?.type === 'baited') {
                    setHud(current => ({ ...current, baitReady: true }));
                }
                paint();
            }
            if (playingRef.current) frame = requestAnimationFrame(tick);
        };
        const updateActivity = () => {
            cancelAnimationFrame(frame);
            previous = 0;
            const active = visible && !document.hidden && playingRef.current;
            pond.dataset.active = String(active);
            if (active) frame = requestAnimationFrame(tick);
            else keysRef.current.clear();
        };
        updateActivityRef.current = updateActivity;
        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            updateActivity();
        });
        observer.observe(pond);
        document.addEventListener('visibilitychange', updateActivity);
        paint();
        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            resize.disconnect();
            updateActivityRef.current = null;
            window.removeEventListener('scroll', invalidateRect);
            document.removeEventListener('visibilitychange', updateActivity);
        };
    }, [paint, changeMode]);

    useEffect(() => {
        if (mode === 'game-over') restartButtonRef.current?.focus({ preventScroll: true });
        else if (mode === 'playing' && ['game-over', 'restarting'].includes(previousModeRef.current)) pondRef.current?.focus({ preventScroll: true });
        previousModeRef.current = mode;
    }, [mode]);
    const movePointer = event => {
        if (!playingRef.current) return;
        if (event.pointerType !== 'mouse' && !event.currentTarget.hasPointerCapture(event.pointerId)) return;
        const rect = pondRectRef.current || (pondRectRef.current = pondRef.current.getBoundingClientRect());
        aimHook(gameRef.current, (event.clientY - rect.top) / rect.height);
    };
    const handleKey = event => {
        if (event.key.toLowerCase() === 'r') {
            requestRestart();
            return;
        }
        if (event.key === 'Escape') {
            if (playingRef.current) changeMode('paused');
            return;
        }
        if (event.code === 'Space') {
            event.preventDefault();
            if (!playingRef.current) changeMode('playing');
            else if (gameRef.current.caught !== null || !gameRef.current.baitReady) gameRef.current.reeling = true;
        } else if (['ArrowUp', 'ArrowDown'].includes(event.key) && playingRef.current) {
            event.preventDefault();
            keysRef.current.add(event.key);
        }
    };
    const gameOverOpen = mode === 'game-over' || mode === 'restarting';
    const status = hud.health === 0 ? `Game over. Final score: ${hud.score}. Choose Restart to play again.`
        : `${hud.caught ? 'Fish caught. ' : !hud.baitReady ? 'Bait lost. Reel to the surface to reload. ' : ''}Score: ${hud.score}. Bait remaining: ${hud.health}.`;

    return (
        <section ref={fishTankRef} className="fishing-section" aria-label="Fishing game"
            style={{ '--fishing-surface-height': `${SURFACE_MIN_HEIGHT}px` }}>
            <div className="fishing-heading" inert={gameOverOpen}>
                <div className="fishing-scoreboard fishing-health" aria-label={`Health: ${hud.health} of ${INITIAL_HEALTH}`}>
                    <Image src={Ham} width={44} height={44} alt="" />
                    <div className="fishing-score"><strong>{hud.health}</strong></div>
                    {healthLoss !== null && <span key={healthLoss} className="fishing-score-gain fishing-health-loss" aria-hidden="true"
                        onAnimationEnd={() => setHealthLoss(current => current === healthLoss ? null : current)}>−1</span>}
                </div>
                <div className="fishing-scoreboard" aria-label="Fishing score">
                    <Image src={FishSprite} width={44} height={44} alt="" />
                    <div className="fishing-score"><strong>{hud.score}</strong></div>
                    {scoreGain && <span key={scoreGain.id} className="fishing-score-gain" aria-hidden="true"
                        onAnimationEnd={() => setScoreGain(current => current?.id === scoreGain.id ? null : current)}>
                        +{scoreGain.points}
                    </span>}
                </div>
            </div>
            <div className="fishing-pond" ref={pondRef} tabIndex={0} role="region"
                aria-label="Fishing pond" aria-describedby="fishing-controls"
                data-mode={mode}
                data-bait-ready={hud.baitReady}
                inert={gameOverOpen}
                onPointerMove={movePointer}
                onPointerDown={event => {
                    if (gameRef.current?.health === 0) return;
                    if (event.pointerType !== 'mouse' && !event.target.closest('.fishing-cast-zone')) return;
                    if (!playingRef.current) changeMode('playing');
                    event.currentTarget.focus({ preventScroll: true });
                    event.currentTarget.setPointerCapture(event.pointerId);
                    movePointer(event);
                }}
                onPointerUp={event => {
                    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
                }}
                onKeyDown={handleKey} onKeyUp={event => keysRef.current.delete(event.key)} onBlur={() => keysRef.current.clear()}
            >
                <div className="fishing-water" aria-hidden="true" />
                <div className="fishing-surface" aria-hidden="true">
                    <div className="fishing-surface-line" />
                    <Image className="fishing-rod" src={FishingRod} alt="" width={224} height={224} draggable={false} />
                    <div className="fishing-hole">
                        <div className="fishing-hole-water" />
                    </div>
                </div>
                <div ref={lineRef} className="fishing-line" aria-hidden="true" />
                <div ref={hookRef} className="fishing-hook" style={{ '--hook-size': `${HOOK_SIZE}px` }} aria-hidden="true">
                    <Image src={HookSprite} alt="" width={HOOK_SIZE} height={HOOK_SIZE} draggable={false} />
                </div>
                <div ref={baitRef} className="fishing-bait" style={{ '--bait-size': `${BAIT_SIZE}px` }} aria-hidden="true">
                    <Image src={Ham} alt="" width={BAIT_SIZE} height={BAIT_SIZE} draggable={false} />
                </div>
                <div className="fishing-school" aria-hidden="true">
                    {fishAppearances.map((fish, index) => <div className={`fishing-fish fishing-fish-${fish.type}`} key={fish.id}
                        ref={element => { fishRefs.current[index] = element; }}
                        style={{ '--fish-scale': fish.size, '--swim-delay': `${index * -0.3}s`, '--jellyfish-angle': `${fish.direction * 45}deg` }}>
                        <Image className="fishing-jellyfish-sprite" src={JellyfishSprite} alt="" width={100} height={100} draggable={false} />
                        <div className="fish-rotator" ref={element => { rotatorRefs.current[index] = element; }}>
                            <div className="fish-body-wrapper fishing-fish-body">
                                <div className="fishing-fish-swim">
                                    <Image src={fish.type === 'tropical' ? TropicalFishSprite : FishSprite} alt="" width={160} height={160} draggable={false} />
                                    {fish.hat && <Image className="fishing-fish-hat" src={fishHats[fish.type][fish.hat]} alt="" width={160} height={160} draggable={false} />}
                                </div>
                            </div>
                        </div>
                    </div>)}
                </div>
                <div className="fishing-scenery" aria-hidden="true">
                    <Image className="fishing-statue" src={Statue} alt="" draggable={false} />
                    <div className="fishing-depth" />
                    <Image className="fishing-coral fishing-coral-left" src={Coral} alt="" draggable={false} />
                    <Image className="fishing-coral fishing-coral-middle" src={Coral} alt="" draggable={false} />
                    <Image className="fishing-coral fishing-coral-right" src={Coral} alt="" draggable={false} />
                </div>
                <div className="fishing-cast-zone" data-lenis-prevent-touch="" aria-hidden="true" />
            </div>
            {gameOverOpen && <div className="fishing-game-over" data-closing={mode === 'restarting'}
                onAnimationEnd={event => {
                    if (event.target === event.currentTarget && event.animationName === 'fishing-game-over-out' && mode === 'restarting') restart();
                }}
                onKeyDown={event => {
                    if (event.key.toLowerCase() === 'r') {
                        event.preventDefault();
                        requestRestart();
                    }
                }}>
                <div className="fishing-game-over-card" role="dialog" aria-busy={mode === 'restarting'} aria-label={`Game over. Final score: ${hud.score}.`}>
                    <h2>Game Over</h2>
                    <div className="fishing-final-score">
                        <span>Final Score:</span>
                        <span className="fishing-final-score-value">{hud.score}</span>
                    </div>
                    <button ref={restartButtonRef} className="fishing-restart" disabled={mode === 'restarting'} onClick={requestRestart}>Play again</button>
                </div>
            </div>}
            <p className="fishing-sr-only" role="status">{status}</p>
            <p className="fishing-sr-only" id="fishing-controls">Move your mouse up and down, or drag the center line, to catch a fish and lift it to the top of the water. Only the tip touching a jellyfish costs one bait and removes any hooked fish. Reel to the surface to reload before catching another fish. At zero bait, choose Play again to restart. Up and down arrow keys move the hook, Space reels in or reloads, Escape pauses, R restarts.</p>
            <audio ref={biteRef} src="/bite.wav" preload="none" />
            <audio ref={scoreAudioRef} src="/bubble_pop.mp3" preload="none" />
        </section>
    );
}
