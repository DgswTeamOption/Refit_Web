import { Screen } from './Screen.jsx';
import '../nfc.css';

const screenAlt = {
    calendar: '학생 홈의 2026년 8월 수업 달력',
    student: '학생 홈의 알림, 수업 달력과 내 수업 목록',
    nfc: '영어1 수업의 출결 달력, NFC 출석 버튼과 공지',
};

export default function IntroPhone({ attendance = false, complete = false, eager = false, priority = false, name = attendance ? 'nfc' : 'student' }) {
    const alt = screenAlt[name] ?? '리핏 모바일 화면';

    return (
        <div className="ri-handset">
            <div className="ri-handset__display">
                <Screen name={name} eager={eager} priority={priority} alt={alt} />
                {attendance && (
                    <span data-nfc-action="" className="ri-handset__action" role="status">
                        {complete ? '✓ 출석 완료' : 'NFC 태그하기'}
                    </span>
                )}
                {attendance && complete && (
                    <div className="ri-nfc-demo" aria-hidden="true">
                        <span className="ri-handset__action ri-nfc-ready">NFC 출석하기</span>
                        <div className="ri-nfc-dim" />
                        <div className="ri-nfc-sheet">
                            <i className="ri-nfc-phone-back" />
                            <strong>NFC 태그하기</strong>
                            <small>휴대폰 뒷면을 리핏 태그에<br />가까이 대고 잠시 기다려 주세요</small>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
