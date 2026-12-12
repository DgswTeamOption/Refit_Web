import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { StartLink } from './Parts.jsx';

export default function Hero() {
    const root = useRef(null);

    useLayoutEffect(() => {
        const media = gsap.matchMedia();
        media.add('(prefers-reduced-motion: no-preference)', () => {
            const titleLines = root.current?.querySelectorAll('.ri-hero-title-line');
            const action = root.current?.querySelector('.ri-start-link');
            const mockups = root.current?.querySelectorAll('.ri-hero-mockup');
            const intro = gsap.timeline({ defaults: { ease: 'power2.out' } });

            intro.from(titleLines, { y: 24, opacity: 0, duration: 0.6, stagger: 0.08 })
                .from(action, { y: 12, opacity: 0, duration: 0.45 }, '-=0.24')
                .from(mockups, { y: 20, opacity: 0, duration: 0.62, stagger: 0.1 }, '-=0.2');
        }, root);

        return () => media.revert();
    }, []);

    return (
        <section id="overview" className="ri-hero" ref={root}>
            <div className="ri-wrap ri-hero-layout">
                <div className="ri-hero-copy">
                    <h1 className="ri-hero-title">
                        <span className="ri-hero-title-line">복잡했던 학원 관리,</span>
                        <span className="ri-hero-title-line"><span className="ri-hero-title-brand">리핏</span>으로 간편하게</span>
                    </h1>
                    <div className="ri-hero-actions">
                        <StartLink arrow="→" />
                    </div>
                </div>
                <div className="ri-hero-stage">
                    <img
                        className="ri-hero-mockup ri-hero-mockup--teacher"
                        src="/introduce/hero-teacher-mockup-1146.webp"
                        srcSet="/introduce/hero-teacher-mockup-400.webp 400w, /introduce/hero-teacher-mockup-800.webp 800w, /introduce/hero-teacher-mockup-1146.webp 1146w"
                        sizes="(max-width: 767px) 55vw, (max-width: 1180px) 396px, 407px"
                        alt="선생님 화면이 표시된 Refit 휴대폰 목업"
                        width="1146"
                        height="1455"
                        loading="eager"
                        decoding="async"
                    />
                    <img
                        className="ri-hero-mockup ri-hero-mockup--student"
                        src="/introduce/hero-student-mockup-1014.webp"
                        srcSet="/introduce/hero-student-mockup-400.webp 400w, /introduce/hero-student-mockup-800.webp 800w, /introduce/hero-student-mockup-1014.webp 1014w"
                        sizes="(max-width: 767px) 50vw, (max-width: 1180px) 360px, 370px"
                        alt="학생 화면이 표시된 Refit 휴대폰 목업"
                        width="1014"
                        height="1564"
                        loading="eager"
                        fetchPriority="high"
                        decoding="async"
                    />
                </div>
            </div>
        </section>
    );
}
