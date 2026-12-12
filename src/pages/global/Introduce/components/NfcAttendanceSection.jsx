import IntroPhone from './IntroPhone.jsx';



function NfcTag() {
    return (
        <div className="ri-tag" aria-hidden="true">
            <div className="ri-tag__face">
                <svg viewBox="0 0 40 25" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round">
                    <path d="M2.8 12a21 21 0 0 1 34.4 0 M7.7 15.4a15 15 0 0 1 24.6 0 M12.6 18.8a9 9 0 0 1 14.8 0" />
                    <circle cx="20" cy="23" r="1.15" fill="currentColor" stroke="none" />
                </svg>
                <img src="/logo.svg" alt="" width="48" height="23" />
            </div>
        </div>
    );
}

export default function NfcAttendanceSection() {
    return (
        <section id="nfc" className="ri-band ri-nfc">
            <div className="ri-wrap ri-split">
                <div className="ri-nfc-copy">
                    <h2>태그 한 번이면,<br />출석 끝</h2>
                    <p>스마트폰을 가까이 대기만 하면 출석이 완료돼요</p>
                    <aside>학원에 필요한 NFC 태그도 무료로 제공해 드려요</aside>
                </div>
                <div className="ri-nfc-devices">
                    <div className="ri-scene-phone"><IntroPhone attendance complete /></div>
                    <div className="ri-scene-tag"><NfcTag /></div>
                </div>
            </div>
        </section>
    );
}
