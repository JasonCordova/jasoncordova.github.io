'use client';

import './index.css';
import Image from 'next/image';
import SunglassesEmoji from '../../../public/sunglasses.webp';
import HeartEmoji from '../../../public/heart.webp';
import FireEmoji from '../../../public/fire.webp';
import HandshakeEmoji from '../../../public/handshake.webp';
import CowboyEmoji from '../../../public/cowboy.webp';
import WaveEmoji from '../../../public/wave.webp';

import {useRef, useState, useEffect, useLayoutEffect} from 'react';

const emojis = [
    { src: SunglassesEmoji, alt: 'Sunglasses emoji' },
    { src: HeartEmoji, alt: 'Heart emoji' },
    { src: FireEmoji, alt: 'Fire emoji' },
    { src: HandshakeEmoji, alt: 'Handshake emoji' },
    { src: CowboyEmoji, alt: 'Cowboy emoji' },
];

const Message = (props) => {

    const emojiRef = useRef(null);
    const [reaction, setReaction] = useState({ index: 0, clicks: 0 });

    const handleClick = () => {

        setReaction(current => ({
            index: (current.index + 1) % emojis.length,
            clicks: current.clicks + 1,
        }));

        window.dispatchEvent(new CustomEvent('bubblePop'));

    }

    useEffect(() => {

        setReaction(current => current.clicks === 0
            ? { ...current, index: Math.floor(Math.random() * emojis.length) }
            : current);

    }, []);

    useLayoutEffect(() => {
        if (reaction.clicks === 0) return;

        // Animate after React selects the new emoji, without the entrance delay.
        const animation = emojiRef.current.animate([
            { transform: 'scale(0)', offset: 0 },
            { transform: 'scale(1.2)', offset: 0.6 },
            { transform: 'scale(1)', offset: 1 },
        ], { duration: 400, easing: 'ease-out' });

        return () => animation.cancel();
    }, [reaction.clicks]);

    return (

        <div className={`message clipped ${props.type === "receiver" ? "" : "sender"}${reaction.clicks > 0 ? " has-reacted" : ""}`} onClick={handleClick}>

            <div className="message-reaction">
                <span ref={emojiRef} className="reaction-emoji">
                    {emojis.map((emoji, index) => (
                        <Image
                            key={emoji.alt}
                            src={emoji.src}
                            alt={emoji.alt}
                            loading="eager"
                            aria-hidden={reaction.index !== index}
                            className={`reaction-image${reaction.index === index ? " active" : ""}`}
                        />
                    ))}
                </span>
                <div className="react-bubble1"></div>
                <div className="react-bubble2"></div>
            </div>

                <>

                    <div className="message-content">
                        <span>{props.message}</span>
                        {props.emoji != null ? <Image className="emoji" src={WaveEmoji} alt="Hand waving"></Image> : ""}
                    </div>
                    <svg className="message-edge" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20.6 18.971"><path d="M0 12.259a24.319 24.319 0 0 0 8.426 4.781A53.363 53.363 0 0 0 20.6 18.971s-7.7-5.226-8.957-10.48a54.431 54.431 0 0 1-.937-8.49s-3.274 2.708-5.951 5.11S0 9.611 0 9.611v2.649Z"/></svg>

                </>


        </div>

    );

}

export default Message;
