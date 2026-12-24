<p align="center">
  <img src="public/refit-share.jpg" alt="Refit" width="100%">
</p>

# Refit Web

**학원 수업의 결석부터 보강까지, 한 곳에서 관리하는 서비스 — Refit**

Refit Web은 학생과 선생님이 수업·출결·결석·보강 일정을 함께 관리하는 Refit의 웹 클라이언트입니다.
학생은 결석과 보강을 신청하고, 선생님은 이를 승인하며 출석과 시간표를 관리합니다.

---

## 주요 기능

가입할 때 고른 역할(학생/선생님)에 따라 화면이 달라집니다.

| 기능 | 학생 | 선생님 |
| --- | --- | --- |
| 수업 | 수업 코드로 참여, 나가기 | 만들기, 삭제, 수업 코드 공유 |
| 캘린더 | 출석·결석·보강 일정 확인 | 수업별 일정 확인 |
| 학생 | | 학생 목록 조회, 이름 검색 |
| 시간표 | | 학생별 요일 시간표 등록, 수정, 삭제 |
| 출석 | 이번 달 출석 현황, 최근 출석 기록 확인 | 날짜별 출석 상태 관리, 월별 현황 확인 |
| 결석 | 신청, 취소 | 승인, 거절 |
| 보강 | 가능 시간에 신청, 원하는 시간 제안, 취소 | 가능 시간과 정원 설정, 승인, 거절 |
| 공지 | 확인 | 작성, 수정, 삭제 |
| Refit AI | | 학생 정보, 이번 달 결석·보강 현황, 보강 미제안 학생, 보강 시간 추천 |

- **계정**: 이메일 인증코드 로그인(비밀번호 없음), Google 로그인, 이름과 프로필 사진 변경, 회원 탈퇴
- **알림**: 읽음 처리, 모두 읽음, 삭제
- **공개 페이지**: 서비스 소개, 자주 묻는 질문, 이용약관, 개인정보 처리방침

NFC 태그 출석과 태그 등록은 모바일 앱([Refit_App](https://github.com/DgswTeamOption/Refit_App))에서 할 수 있습니다.

---

## 기술 스택

| 분류 | 기술 |
| --- | --- |
| Language / Library | JavaScript (JSX), React 19 |
| Build | Vite 8 |
| Routing | React Router 7 |
| Style | CSS, styled-components |
| Animation | GSAP, Lenis |
| Lint | Oxlint |
| Infra | AWS EC2, Nginx, GitHub Actions |

---

## 시작하기


### 1. 설치

```bash
git clone https://github.com/DgswTeamOption/Refit_Web.git
cd Refit_Web
npm install
```

### 2. 환경변수

`.env.example`을 복사해 `.env`를 만들고 값을 채워주세요. (`.env`는 git에 올리지 않습니다)

```bash
cp .env.example .env
```

| 변수 | 설명 |
| --- | --- |
| `VITE_GOOGLE_CLIENT_ID` | Google 로그인용 OAuth 클라이언트 ID (Google Cloud Console에서 발급) |
| `VITE_API_BASE_URL` | 백엔드 API 주소. 비워두면 현재 주소로 요청하며, 개발 서버에서는 Vite 프록시를 사용 |

### 3. 실행

```bash
npm run dev
```

> 개발 서버는 `/api`, `/uploads`, `/notifications` 요청을 **운영 서버** 로 전달합니다.
> 로컬에서 만들거나 삭제한 데이터도 실제 서비스에 반영되니 주의해주세요.
> 로컬 백엔드([Refit_Server](https://github.com/DgswTeamOption/Refit_Server))를 쓰려면 `vite.config.js`의 프록시 `target`을 바꿔주세요.

### 명령어

| 명령어 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 배포용 빌드와 공개 페이지 사전 렌더링 |
| `npm run preview` | 빌드 결과 미리보기 |
| `npm run lint` | Oxlint 검사 |

---

## 프로젝트 구조

```
├── .github/           # 이슈 · PR 템플릿, 배포 워크플로
├── deploy/            # Nginx 경로 설정과 출시 가이드
├── public/            # 이미지, 폰트, robots.txt, sitemap.xml
├── scripts/
│   └── prerender.mjs  # 빌드 후 페이지별 HTML 생성
└── src/
    ├── api/           # 서버 API 호출
    ├── assets/        # 아이콘과 이미지
    ├── components/    # 공통 컴포넌트와 레이아웃
    ├── pages/
    │   ├── global/    # 소개, FAQ, 로그인, 회원가입, 내 정보, 약관
    │   ├── student/   # 학생 화면
    │   └── teacher/   # 선생님 화면
    ├── seo/           # 페이지별 메타데이터와 사전 렌더링
    ├── styles/        # 전역 스타일
    ├── utils/         # 인증 세션 등 공통 함수
    ├── App.jsx        # 라우트와 역할별 접근 제어
    └── main.jsx       # 진입점
```

### 주요 경로

| 경로 | 화면 | 접근 |
| --- | --- | --- |
| `/` | 서비스 소개 | 전체 |
| `/faq` | 자주 묻는 질문 | 전체 |
| `/terms`, `/privacy` | 이용약관, 개인정보 처리방침 | 전체 |
| `/login`, `/signup` | 로그인, 회원가입 | 전체 |
| `/personal-info` | 내 정보 | 로그인한 사용자용 |
| `/student` | 내 수업 목록과 캘린더 | 학생 |
| `/class/:classId` | 수업 상세 (메인, 결석 일정, 보강 일정) | 학생 |
| `/teacher` | 내 수업 목록과 캘린더 | 선생님 |
| `/teacher/class/:classId` | 수업 홈과 공지 | 선생님 |
| `/teacher/class/:classId/management` | 학생, 결석, 출석, 보강, 시간표 관리 | 선생님 |

---

## 인증 방식

- 토큰은 HttpOnly 쿠키로 주고받으며, 모든 API 요청에 `X-Client: web` 헤더를 붙입니다.
- 401 응답을 받으면 `POST /api/auth/refresh`로 토큰을 재발급받고 요청을 한 번 다시 보냅니다.
- 화면의 역할 검사는 페이지 이동용이며, 실제 권한은 서버가 검사합니다.


---

## 다른 레포지토리

| 레포지토리 | 설명 |
| --- | --- |
| [Refit_Server](https://github.com/DgswTeamOption/Refit_Server) | Spring Boot API 서버 |
| [Refit_App](https://github.com/DgswTeamOption/Refit_App) | React Native 모바일 앱 |

## 라이선스

[MIT](LICENSE) © 2026 Option 팀 (DgswTeamOption)
