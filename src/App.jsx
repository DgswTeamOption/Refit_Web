import { lazy, Suspense, useSyncExternalStore } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import MainLayout from './components/MainLayout/MainLayout.jsx';
import ScrollToTop from './components/ScrollToTop/ScrollToTop.jsx';
import StudentLayout from './components/StudentLayout/StudentLayout.jsx';
import { getAuthenticatedRole, subscribeAuthSession } from './utils/auth.js';

import { usePageMetadata } from './seo/usePageMetadata.js';

import { loadInitialPage } from './seo/loadInitialPage.js';

const FaQ = lazy(loadInitialPage['/faq']);
const Introduce = lazy(loadInitialPage['/']);
const Login = lazy(loadInitialPage['/login']);
const PersonalInfo = lazy(() => import('./pages/global/PersonalInfo/PersonalInfo.jsx'));
const Signup = lazy(loadInitialPage['/signup']);
const TermsOf = lazy(() => import('./pages/global/TermsOf/TermsOf.jsx'));
const StudentClass = lazy(() => import('./pages/student/Class/Class.jsx'));
const StudentOverview = lazy(() => import('./pages/student/Overview/Overview.jsx'));
const TeacherClass = lazy(() => import('./pages/teacher/Class/Class.jsx'));
const TeacherHome = lazy(() => import('./pages/teacher/Home/Home.jsx'));
const TeacherOverview = lazy(() => import('./pages/teacher/Overview/Overview.jsx'));

const PAGE_PATHS = {
    login: '/login',
    signup: '/signup',
    student: '/student',
    teacher: '/teacher',
    'personal-info': '/personal-info',
    faq: '/faq',
    terms: '/terms',
    privacy: '/privacy',
    introduce: '/',
    'service-intro': '/',
};

const LEGACY_PAGE_PATHS = {
    ...PAGE_PATHS,
    student: '/student',
    teacher: '/teacher',
    memo: '/memo',
};

function Landing({ Page }) {
    const { search, hash } = useLocation();
    const legacyPage = new URLSearchParams(search).get('page');
    const destination = Object.hasOwn(LEGACY_PAGE_PATHS, legacyPage)
        ? LEGACY_PAGE_PATHS[legacyPage]
        : hash === '#class/english1' ? '/teacher/class/english1' : '/';

    return destination === '/' ? <Page /> : <Navigate to={destination} replace />;
}

function IntroduceRedirect() {
    const { search, hash } = useLocation();
    return <Navigate to={{ pathname: '/', search, hash }} replace />;
}

function NotFound() {
    return (
        <main className="not-found">
            <img src="/logo.svg" width="88" alt="Refit" />
            <strong>404</strong>
            <h1>페이지를 찾을 수 없어요</h1>
            <p>주소가 정확한지 다시 확인해 주세요</p>
            <a href="/">홈으로 돌아가기</a>
        </main>
    );
}

function RequireRole({ role }) {
    // 이 가드는 화면 전환용이며 API의 권한 검사를 대신하지 않는다.
    const activeRole = useSyncExternalStore(subscribeAuthSession, getAuthenticatedRole, () => '');

    if (!activeRole) return <Navigate to="/login" replace />;
    if (activeRole !== role) return <Navigate to={`/${activeRole}`} replace />;
    return <Outlet />;
}

export default function App({ publicPage } = {}) {
    const { pathname } = useLocation();
    usePageMetadata(pathname);
    const LandingPage = publicPage?.path === '/' ? publicPage.Component : Introduce;
    const FaqPage = publicPage?.path === '/faq' ? publicPage.Component : FaQ;
    const navigate = useNavigate();
    const onNavigate = (page) => navigate(PAGE_PATHS[page] ?? '/login');

    return (
        <Suspense fallback={null}>
            <ScrollToTop />
            <Routes>
                <Route path="/login" element={<Login onNavigate={onNavigate} />} />
                <Route path="/signup" element={<Signup onNavigate={onNavigate} />} />

                <Route element={<RequireRole role="student" />}>
                    <Route element={<StudentLayout />}>
                        <Route path="/student" element={<StudentOverview />} />
                        <Route path="/class/:classId" element={<StudentClass />} />
                    </Route>
                </Route>

                <Route element={<RequireRole role="teacher" />}>
                    <Route element={<MainLayout />}>
                        <Route path="/teacher" element={<TeacherOverview />} />
                        <Route path="/teacher/class/:classId/management" element={<TeacherHome />} />
                        <Route path="/teacher/class/:classId" element={<TeacherClass />} />
                    </Route>
                </Route>

                <Route element={<MainLayout />}>
                    <Route path="/personal-info" element={<PersonalInfo onNavigate={onNavigate} />} />
                    <Route path="/" element={<Landing Page={LandingPage} />} />
                    <Route path="/faq" element={<FaqPage />} />
                    <Route path="/terms" element={<TermsOf documentType="terms" />} />
                    <Route path="/privacy" element={<TermsOf documentType="privacy" />} />
                    <Route path="/introduce" element={<IntroduceRedirect />} />
                </Route>

                <Route path="*" element={<NotFound />} />
            </Routes>
        </Suspense>
    );
}
