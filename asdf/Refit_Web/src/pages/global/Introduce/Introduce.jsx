import './Introduce.css';
import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Hero from './components/Hero.jsx';
import Story from './components/Story.jsx';

gsap.registerPlugin(ScrollTrigger);

export default function Introduce() {
    const { hash, key } = useLocation();
    useLayoutEffect(() => {
        const id = hash.slice(1);
        if (!['overview', 'problem', 'features', 'start', 'ai', 'nfc'].includes(id)) return;
        const frame = requestAnimationFrame(() => {
            const story = ScrollTrigger.getById('intro-story');
            if (story && id in story.animation.labels) {
                window.scrollTo({ top: story.labelToScroll(id), behavior: 'instant' });
            } else {
                document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
            }
        });
        return () => cancelAnimationFrame(frame);
    }, [hash, key]);

    return (
        <main className="ri" id="intro-content">
            <Hero />
            <Story />
        </main>
    );
}
