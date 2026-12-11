import { StartLink } from './Parts.jsx';

const lines = ['수업에 더 집중할 수 있도록', '리핏이 도와줄게요'];

export default function FinalCta() {
    return (
        <section className="ri-closing">
            <h2 aria-label={lines.join(' ')}>
                {lines.map((line, index) => (
                    <span key={line} aria-hidden="true">
                        {index > 0 && <br />}
                        {Array.from(line, (letter, i) => letter === ' ' ? ' ' : (
                            <span key={i} data-closing-letter="">{letter}</span>
                        ))}
                    </span>
                ))}
            </h2>
            <StartLink arrow="→" />
        </section>
    );
}
