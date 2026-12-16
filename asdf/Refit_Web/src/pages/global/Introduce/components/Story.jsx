import { useLayoutEffect, useRef } from 'react';
import { mountStory } from './storyMotion.js';
import studentIcon from '../../../../assets/Vector.svg';
import teacherIcon from '../../../../assets/Book.svg';
import Calendar from '../../../../components/Calendar/Calendar.jsx';
import aiLogo from '../../../../assets/RefitAI.svg';
import FinalCta from './FinalCta.jsx';
import NfcAttendanceSection from './NfcAttendanceSection.jsx';
import Condition from '../../../../components/Condition/Condition.jsx';
import '../story.css';

function DemoCursor({ className }) {
    return (
        <svg className={className} aria-hidden="true" viewBox="0 0 20 26" fill="currentColor">
            <path d="M2 2v20l5-5 4 8 4-2-4-8h7Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
    );
}

function StartGuide() {
    return (
        <section id="start" className="ri-band">
            <div className="ri-wrap ri-guide">
                <h2>3단계면 준비끝</h2>
                <ol className="ri-onboarding">
                    <li><h3><small>01</small>이메일 인증</h3>
                        <div className="ri-guide-art ri-guide-code">
                            <div role="img" aria-label="인증번호 123456">{Array.from('123456', digit => <b aria-hidden="true" key={digit}><span>{digit}</span></b>)}</div>
                            <strong><span aria-hidden="true">✓ </span>이메일 인증 완료</strong>
                        </div>
                    </li>
                    <li><h3><small>02</small>역할 선택</h3>
                        <div className="ri-guide-art ri-guide-roles">
                            <span><img src={studentIcon} alt="" />학생</span>
                            <span className="ri-guide-teacher"><img src={teacherIcon} alt="" />선생님</span>
                        </div>
                    </li>
                    <li><h3><small>03</small>수업 시작</h3>
                        <div className="ri-guide-art ri-guide-class">
                            <strong>수업 코드</strong>
                            <div className="ri-guide-share">
                                <b>B2C82B37</b>
                                <span className="ri-guide-copy"><i aria-hidden="true" />복사</span>
                            </div>
                            <small>수업 코드를 복사했어요</small>
                        </div>
                    </li>
                </ol>
                <DemoCursor className="ri-guide-cursor" />
            </div>
        </section>
    );
}

export default function Story() {
    const root = useRef(null);
    useLayoutEffect(() => mountStory(root.current), []);

    return (
        <div className="ri-story" ref={root}>
            <div className="ri-story-stage">
                <section id="problem" className="ri-band ri-neutral">
                    <div className="ri-wrap ri-split">
                        <h2>아직도 보강 일정을<br />메신저로 관리하시나요?</h2>
                        <div className="ri-dialog">
                            <ol>
                                <li><small>학생</small><p>선생님, 오늘 수업에 못 갈 것 같아요</p></li>
                                <li><small>선생님</small><p>그럼 다음 주 수요일에 보강할까요?</p></li>
                                <li><small>학생</small><p>그날은 다른 수업이 있어서 어려울 것 같아요</p></li>
                                <li><small>선생님</small><p>그럼 목요일은 괜찮을까요?</p></li>
                                <li><small>학생</small><p>목요일에는 몇 시에 가능한가요?</p></li>
                            </ol>
                        </div>
                    </div>
                </section>
                <section id="features" className="ri-band">
                    <div className="ri-wrap ri-split">
                        <h2>모든 수업 일정을<br />캘린더로 한눈에</h2>
                        <div className="ri-month"><Calendar selectedDate={11} /></div>
                    </div>
                </section>
                <section id="management" className="ri-band ri-neutral ri-management">
                    <div className="ri-wrap ri-split">
                        <h2>결석부터 보강까지,<br />클릭 한 번으로 관리</h2>
                        <div className="ri-records" aria-label="결석 및 보강 관리 예시">
                            <article className="ri-absence"><h3>결석 관리</h3><table><thead><tr><th>학생</th><th>결석 날짜</th><th>사유</th><th>승인 상태</th></tr></thead>
                                <tbody><tr><td>김민준</td><td>12. 11.</td><td>개인 사정</td><td><span className="ri-status"><span className="ri-actions" aria-hidden="true"><b className="ri-accept">수락</b><b>거절</b></span><span className="ri-approved"><Condition status="수락됨" /></span></span></td></tr></tbody></table>
                            </article>
                            <article className="ri-request"><h3>보강 신청</h3><table><thead><tr><th>학생</th><th>보강 날짜</th><th>시간</th><th>승인 상태</th></tr></thead>
                                <tbody><tr><td>김민준</td><td>12. 17.</td><td>18:00</td><td><span className="ri-status"><span className="ri-actions" aria-hidden="true"><b className="ri-accept">수락</b><b>거절</b></span><span className="ri-approved"><Condition status="수락됨" /></span></span></td></tr></tbody></table>
                            </article>
                            <DemoCursor className="ri-demo-cursor" />
                        </div>
                    </div>
                </section>
                <NfcAttendanceSection />
                <section id="ai" className="ri-band ri-ai-band">
                    <div className="ri-wrap ri-split">
                        <h2>복잡한 월말 정리,<br />질문 한 번으로</h2>
                        <div className="ri-ai-demo">
                            <header><img src={aiLogo} width="40" height="40" alt="" /><div><strong>Refit AI</strong><small>선생님을 위한 출결·보강 도우미</small></div></header>
                            <div className="ri-scope">수업 범위 <b>Option</b></div>
                            <strong>안녕하세요, 선생님</strong>
                            <p>학생의 출결 확인부터 보강 일정까지,<br />필요한 정보를 바로 찾아드릴게요</p>
                            <p className="ri-ai-question">이번 달 결석과 보강 현황을 알려줘</p>
                            <div className="ri-answer"><span className="ri-loading" aria-hidden="true">···</span><p className="ri-reply">12월 결석 1건, 보강 1건(대기 3건)이에요</p></div>
                            <dl className="ri-ai-result">
                                <div><dt>결석</dt><dd>1건</dd></div>
                                <div><dt>보강</dt><dd>1건</dd></div>
                                <div><dt>보강 대기</dt><dd>3건</dd></div>
                            </dl>
                            <div className="ri-ai-composer" aria-hidden="true">
                                <span>학생 이름이나 궁금한 내용을 입력하세요</span>
                                <small>Enter로 전송</small>
                            </div>
                        </div>
                    </div>
                </section>
                <StartGuide />
                <FinalCta />
            </div>
        </div>
    );
}
