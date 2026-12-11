import IntroPhone from './IntroPhone.jsx';



function NfcTag() {
    return (
        <div className="ri-tag" aria-hidden="true">
            <div className="ri-tag__face">
                <img src="/logo.svg" alt="" width="48" height="23" />
                <svg viewBox="0 0 64 36" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
                    <path d="M9 14 Q32 -7 55 14 M16 20 Q32 5 48 20 M23 26 Q32 17 41 26 M31 32h2" />
                </svg>
                <span>NFC</span>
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
