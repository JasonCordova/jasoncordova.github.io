import { forwardRef, memo, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import Image from 'next/image';
import BubbleSprite from '../../assets/bubble.webp';

const autoPopDelayMs = 3000;
const popCleanupDelayMs = 200;

const Bubble = memo(function Bubble({ bubble, onExit }) {
    const { id, x, y, size, rise, duration } = bubble;
    const [popped, setPopped] = useState(false);
    const finished = useRef(false);

    const pop = useCallback(() => {
        if (finished.current) return;
        finished.current = true;
        setPopped(true);
        window.dispatchEvent(new CustomEvent('bubblePop'));
    }, []);

    useEffect(() => {
        const timer = popped
            ? setTimeout(() => onExit(id), popCleanupDelayMs)
            : setTimeout(pop, autoPopDelayMs);
        return () => clearTimeout(timer);
    }, [id, onExit, pop, popped]);

    const finishRise = event => {
        if (event.target !== event.currentTarget || event.animationName !== 'bubbleRise' || finished.current) return;
        finished.current = true;
        onExit(id);
    };

    return (
        <div
            className={`bubble-holder${popped ? ' popped' : ''}`}
            style={{
                left: `${x}%`,
                top: `${y}%`,
                height: `${size}%`,
                '--bubble-rise': `${rise}%`,
                '--bubble-duration': `${duration}s`,
            }}
            onMouseEnter={pop}
            onClick={pop}
            onAnimationEnd={finishRise}
        >
            <div className="bubble-visual">
                <Image src={BubbleSprite} alt="Bubble" draggable={false} className="bubble" />
            </div>
        </div>
    );
});

const BubbleLayer = forwardRef(function BubbleLayer(_, ref) {
    const nextId = useRef(0);
    const [bubbles, setBubbles] = useState([]);

    const spawn = useCallback((x, y) => {
        const size = 4 + Math.random() * 4;
        // At 60 fps the old rise speed was 6–12 percent of the tank height per second.
        const speed = 6 + Math.random() * 6;
        const distance = Math.max(0, y + size);
        const bubble = {
            id: nextId.current++,
            x,
            y,
            size,
            // CSS translation percentages are relative to the bubble's own height.
            rise: (distance / size) * 100,
            duration: distance / speed,
        };
        setBubbles(current => [...current, bubble]);
    }, []);

    const removeBubble = useCallback(id => {
        setBubbles(current => current.filter(bubble => bubble.id !== id));
    }, []);

    useImperativeHandle(ref, () => ({ spawn }), [spawn]);

    return bubbles.map(bubble => (
        <Bubble key={bubble.id} bubble={bubble} onExit={removeBubble} />
    ));
});

export default BubbleLayer;
