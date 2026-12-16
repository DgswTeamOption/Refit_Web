import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// The distance between labels gives each scene time to settle before the next handoff.
const scenes = [
    ['problem', 0, '#f5f8fc'],
    ['features', 3, '#ffffff'],
    ['management', 5, '#f5f8fc'],
    ['nfc', 7, '#eaf3ff'],
    ['ai', 9.5, '#f5f8fc'],
    ['start', 12, '#ffffff'],
];
const transition = 0.76;
const coverStart = 16.5;
const coverDuration = 1.6;
const holdDuration = .22;

function addStartGuide(tl, guide) {
    const cursor = guide.querySelector('.ri-guide-cursor');
    const field = guide.querySelector('.ri-guide-code b');
    const teacher = guide.querySelector('.ri-guide-teacher');
    const copy = guide.querySelector('.ri-guide-copy');

    // Measure relative to the guide so the pointer follows each card after a resize.
    function aim(target) {
        return {
            x: () => target.getBoundingClientRect().left - guide.getBoundingClientRect().left + target.offsetWidth / 2,
            y: () => target.getBoundingClientRect().top - guide.getBoundingClientRect().top + target.offsetHeight / 2,
        };
    }
    function click(target, time) {
        tl.to(cursor, { scale: .78, duration: .08, repeat: 1, yoyo: true }, time)
            .to(target, { scale: .95, duration: .08, repeat: 1, yoyo: true }, time);
    }

    gsap.set('.ri-guide-code b span', { autoAlpha: 0 });
    tl.fromTo(cursor, { x: 0, y: () => guide.offsetHeight, opacity: 0 },
        { ...aim(field), opacity: 1, duration: .4, ease: 'power2.out' }, 12);
    click(field, 12.4);
    tl.to('.ri-guide-code b span', { autoAlpha: 1, stagger: .14, duration: .08 }, 12.56)
        .from('.ri-guide-code strong', { autoAlpha: 0, duration: .15 }, 13.36)
        .to(cursor, { ...aim(teacher), duration: .62, ease: 'sine.inOut' }, 13.55)
        .from(teacher, { backgroundColor: '#fff', borderColor: '#d8e2ef', duration: .14 }, 14.16);
    click(teacher, 14.24);
    tl.to(cursor, { ...aim(copy), duration: .62, ease: 'sine.inOut' }, 14.73);
    click(copy, 15.36);
    tl.from('.ri-guide-class small', { autoAlpha: 0, duration: .18 }, 15.53)
        .to(cursor, { opacity: 0, duration: .22 }, 15.93);
}

export function mountStory(root) {
    const media = gsap.matchMedia();
    function pinScenes() {
        const stage = root.querySelector('.ri-story-stage');
        const panels = scenes.map(([id]) => root.querySelector('#' + id));
        const closing = stage.querySelector('.ri-closing');
        const closingLetters = closing.querySelectorAll('[data-closing-letter]');
        const closingButton = closing.querySelector('.ri-start-link');
        gsap.set(closingLetters, { autoAlpha: 0 });
        gsap.set(closingButton, { autoAlpha: 0, y: 8 });
        root.dataset.pinned = '';
        let active = -1;
        function syncAccess(time) {
            const index = time >= coverStart + coverDuration / 2 ? scenes.length : scenes.findLastIndex(([, at]) => time >= at - transition / 2);
            if (index === active) return;
            active = index;
            closing.inert = index !== scenes.length;
            panels.forEach((panel, i) => { panel.inert = i !== index; });
        }
        const calendarHeading = stage.querySelectorAll('.ri-month .CalendarHead, .ri-month .CalendarBlock:nth-child(-n+7)');
        const calendarDates = stage.querySelectorAll('.ri-month .CalendarBlock:nth-child(n+8):not(:empty)');
        const calendarLegend = stage.querySelectorAll('.ri-month .CalendarFoot');
        const aiQuestion = stage.querySelectorAll('.ri-ai-question');
        const aiReply = stage.querySelectorAll('.ri-reply');
        const aiCards = stage.querySelectorAll('.ri-ai-result div');
        gsap.set(calendarHeading, { autoAlpha: 0, y: 5 });
        gsap.set(calendarDates, { autoAlpha: 0, y: 6 });
        gsap.set(calendarLegend, { autoAlpha: 0, y: 5 });
        gsap.set(aiQuestion, { autoAlpha: 0, y: 12 });
        gsap.set(aiReply, { autoAlpha: 0, y: 0 });
        gsap.set(aiCards, { autoAlpha: 0, y: 8 });
        gsap.set('.ri-dialog li', { autoAlpha: 0, y: 18 });
        const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' }, onUpdate() { syncAccess(this.time()); } });
        syncAccess(0);
        scenes.forEach(([id, at, color], index) => {
            tl.addLabel(id, at);
            if (!index) return;
            const previous = panels[index - 1];
            const panel = panels[index];
            const start = at - transition;
            tl.to(stage, { backgroundColor: color, duration: transition }, start)
                .to(previous, { y: -28, autoAlpha: 0, duration: transition * .54 }, start)
                .fromTo(panel, { y: 36, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: transition * .46 }, start + transition * .54);
        });
        const records = stage.querySelector('.ri-records');
        const pointer = records.querySelector('.ri-demo-cursor');
        records.querySelectorAll('article').forEach((card, index) => {
            const button = card.querySelector('.ri-accept');
            const start = 4.76 + index * .81;
            tl.set(card.querySelector('.ri-actions'), { opacity: 1 }, 0)
                .from(card.querySelector('.ri-approved'), { opacity: 0, duration: .12 }, start + .56)
                .to(pointer, {
                    x: () => button.getBoundingClientRect().left - records.getBoundingClientRect().left + button.offsetWidth / 2,
                    y: () => button.getBoundingClientRect().top - records.getBoundingClientRect().top + button.offsetHeight / 2,
                    opacity: 1, duration: .4, ease: 'sine.inOut',
                }, start)
                .to(button, { scale: .92, duration: .08, repeat: 1, yoyo: true }, start + .4)
                .to(card.querySelector('.ri-actions'), { opacity: 0, duration: .12 }, start + .56);
        });
        tl.to(pointer, { opacity: 0, duration: .13 }, 6.26);
        const phone = stage.querySelector('.ri-scene-phone');
        tl.fromTo(phone, { xPercent: -30 }, { xPercent: 0, duration: .42 }, 7.48)
            .from('.ri-nfc-dim', { autoAlpha: 0, duration: .26 }, 7.14)
            .from('.ri-nfc-sheet', { autoAlpha: 0, yPercent: 5, duration: .26 }, 7.14)
            .set('.ri-nfc-ready', { autoAlpha: 0 }, 8)
            .to('.ri-nfc-sheet', { autoAlpha: 0, yPercent: 3, duration: .22 }, 8)
            .to('.ri-nfc-dim', { autoAlpha: 0, duration: .22 }, 8);
        addStartGuide(tl, stage.querySelector('.ri-guide'));
        tl.to('.ri-dialog li', { autoAlpha: 1, y: 0, stagger: .4, duration: .34 }, .23)
            .to(calendarHeading, {
                autoAlpha: 1, y: 0, duration: .15, stagger: .012,
            }, 2.96)
            .to(calendarDates, {
                autoAlpha: 1, y: 0, duration: .13, stagger: { amount: .57 },
            }, 3.22)
            .to(calendarLegend, { autoAlpha: 1, y: 0, duration: .16 }, 3.94)
            .to(aiQuestion, { autoAlpha: 1, y: 0, duration: .35 }, 9.65)
            .to(aiReply, { autoAlpha: 1, duration: .35 }, 9.84)
            .to(aiCards, { autoAlpha: 1, y: 0, stagger: .13, duration: .3 }, 10.1)
            .fromTo(closing, { yPercent: 100 }, { yPercent: 0, duration: coverDuration }, coverStart)
            .to(closingLetters, {
                autoAlpha: 1, duration: .1, stagger: .055,
            }, coverStart + coverDuration)
            .to(closingButton, {
                autoAlpha: 1, y: 0, duration: .25,
            })
            .to({}, { duration: holdDuration });
        tl.addLabel('closing', coverStart + coverDuration);
        // Keep scene content scrubbed, but let a handoff finish on its own clock.
        const ranges = scenes.slice(1).map(([, end]) => [end - transition, end]);
        ranges.push([coverStart, coverStart + coverDuration]);
        const clock = { time: 0 };
        let previousTime = 0;
        let handoff;
        let destination;
        const driver = gsap.timeline({ onUpdate() {
            const time = clock.time;
            if (time === previousTime) return;
            const forward = time > previousTime;
            previousTime = time;
            // Anchor jumps round to whole pixels. Treat a rounded label as the settled scene.
            const range = ranges.find(([start, end]) => time > start && time < end - .002);
            if (range) {
                const target = forward ? range[1] : range[0];
                if (target === destination) return;
                handoff?.kill();
                destination = target;
                tl.time(gsap.utils.clamp(range[0], range[1], tl.time()));
                handoff = tl.tweenTo(target, { duration: .45, ease: 'sine.inOut' });
            } else {
                handoff?.kill();
                destination = undefined;
                tl.time(time);
            }
        } });
        // Shorten the feature scenes while preserving the closing cover and hold.
        let cursor = 0;
        function advanceTo(end, distanceScale = 1) {
            driver.fromTo(clock, { time: cursor }, {
                time: end, duration: (end - cursor) * distanceScale,
                ease: 'none', immediateRender: false,
            });
            cursor = end;
        }
        scenes.forEach(([id], index) => {
            driver.addLabel(id);
            const [start, end] = ranges[index];
            const distanceScale = id === 'problem' || id === 'features' ? .551 : .684;
            advanceTo(start, distanceScale);
            advanceTo(end, start === coverStart ? 1 : distanceScale);
        });
        driver.addLabel('closing');
        advanceTo(tl.duration());
        root.style.setProperty('--ri-distance-scale', driver.duration() / tl.duration());
        ScrollTrigger.create({
            id: 'intro-story', animation: driver, trigger: root, start: 'top top',
            end: () => '+=' + (root.offsetHeight - stage.offsetHeight), scrub: true,
            invalidateOnRefresh: true,
        });
        return () => {
            handoff?.kill();
            root.style.removeProperty('--ri-distance-scale');
            delete root.dataset.pinned;
            closing.inert = false;
            panels.forEach(panel => { panel.inert = false; });
        };
    }

    media.add('(prefers-reduced-motion: no-preference)', () => {
        const contents = [...root.querySelectorAll('.ri-band > .ri-wrap')];
        const viewport = root.querySelector('.ri-story-stage');
        const sections = [...viewport.children];
        let pinned;
        let frame;
        let width = window.innerWidth;
        let height = window.innerHeight;
        let reading;
        function remember() {
            if (width !== window.innerWidth || height !== window.innerHeight) return;
            const bounds = root.getBoundingClientRect();
            if (bounds.top > 0 || bounds.bottom < height / 2) {
                reading = undefined;
                return;
            }
            const trigger = pinned && ScrollTrigger.getById('intro-story');
            const section = trigger ? sections.find(el => !el.inert)
                : sections.find(el => el.getBoundingClientRect().bottom > height / 2);
            reading = section && { section, progress: trigger ? trigger.progress : null };
        }
        function measure() {
            const available = parseFloat(getComputedStyle(viewport).minBlockSize);
            const fits = contents.every(el => el.offsetHeight + 48 <= available);
            const resized = width !== window.innerWidth || height !== window.innerHeight;
            const location = reading;
            width = window.innerWidth;
            height = window.innerHeight;
            if (fits && !pinned) {
                pinned = gsap.context(pinScenes, root);
                if (location) {
                    const story = ScrollTrigger.getById('intro-story');
                    story.refresh();
                    window.scrollTo({ top: story.labelToScroll(location.section.id || 'closing'), behavior: 'instant' });
                }
            } else if (!fits && pinned) {
                pinned.revert();
                pinned = undefined;
                location?.section.scrollIntoView({ behavior: 'instant', block: 'start' });
            } else if (pinned && resized && location?.progress != null) {
                const story = ScrollTrigger.getById('intro-story');
                story.refresh();
                window.scrollTo({ top: story.start + location.progress * (story.end - story.start), behavior: 'instant' });
            }
            remember();
        }
        function schedule() {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(measure);
        }
        measure();
        const observer = new ResizeObserver(schedule);
        contents.forEach(el => observer.observe(el));
        window.addEventListener('scroll', remember, { passive: true });
        window.addEventListener('resize', schedule);
        return () => {
            observer.disconnect();
            window.removeEventListener('scroll', remember);
            window.removeEventListener('resize', schedule);
            cancelAnimationFrame(frame);
            pinned?.revert();
        };
    }, root);
    return () => media.revert();
}
