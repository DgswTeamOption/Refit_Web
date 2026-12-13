import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Header.css';
import useNotificationFeed from './useNotificationFeed.js';
import bellIcon from '../../assets/bell.svg';
import { fetchCurrentUserProfile, isAuthenticatedSession, logoutAuthSession } from '../../utils/auth';
import { resolveImageUrl } from '../../utils/imageUrl.js';

function formatRelativeTime(isoString) {
    if (typeof isoString !== 'string' || !isoString) return '';
    const date = new Date(isoString.replace(' ', 'T'));
    if (Number.isNaN(date.getTime())) return '';

    const diffMs = Date.now() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 1) return '방금 전';
    if (diffMin < 60) return `${diffMin}분 전`;

    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour}시간 전`;

    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${month}.${day}`;
}

function DefaultProfileAvatar({ className = 'header-profile-icon' }) {
    return (
        <svg
            className={className}
            viewBox="0 0 40 40"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
        >
            <circle cx="20" cy="20" r="20" fill="#DBDBDB" />
            <circle cx="20" cy="14.5" r="6.5" fill="#FFFFFF" />
            <path
                d="M7.5 34.5C9.8 27.6 14.5 24 20 24C25.5 24 30.2 27.6 32.5 34.5C29.1 37.9 24.8 40 20 40C15.2 40 10.9 37.9 7.5 34.5Z"
                fill="#FFFFFF"
            />
        </svg>
    );
}

const Header = ({
    isLoggedIn: isLoggedInProp,
    userName = '학생1',
    showServiceMenu = true,
    isLandingPage = false,
    onLogoClick,
    onLoginClick,
    onSignupClick,
    onLogoutClick,
}) => {
    const navigate = useNavigate();
    const isLoggedIn = isLoggedInProp !== undefined
        ? isLoggedInProp
        : isAuthenticatedSession();
    const [isNotificationOpen, setIsNotificationOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [profileName, setProfileName] = useState(userName);
    const [profileImageUrl, setProfileImageUrl] = useState('');
    const {
        items: notifications, loaded, loadFailed, actionError, actionPending, refresh, markRead, remove,
    } = useNotificationFeed(isLoggedIn, isNotificationOpen);

    const [headerHidden, setHeaderHidden] = useState(false);
    const headerRef = useRef(null);
    useEffect(() => {
        setHeaderHidden(false);
        if (!isLandingPage || isNotificationOpen || isProfileOpen) return;

        const scrollTop = () => Math.max(0, Math.min(window.scrollY,
            document.documentElement.scrollHeight - window.innerHeight));
        let previous = scrollTop();
        function handleScroll() {
            const current = scrollTop();
            if (current <= headerRef.current.offsetHeight) {
                setHeaderHidden(false);
            } else if (Math.abs(current - previous) >= 6) {
                setHeaderHidden(current > previous);
            } else {
                return;
            }
            previous = current;
        }
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, [isLandingPage, isNotificationOpen, isProfileOpen]);

    const notificationRef = useRef(null);
    const profileRef = useRef(null);

    useEffect(() => {
        if (!isLoggedIn) return undefined;

        const controller = new AbortController();

        const loadProfile = async () => {
            try {
                const profile = await fetchCurrentUserProfile({ signal: controller.signal });
                if (!profile) return;

                const name = profile?.name ?? profile?.userName ?? profile?.username ?? '';
                const imageUrl = resolveImageUrl(profile);

                if (typeof name === 'string' && name.trim()) setProfileName(name.trim());
                setProfileImageUrl(imageUrl);
            } catch (error) {
                if (error?.name !== 'AbortError') {
                    setProfileName(userName || '학생1');
                    setProfileImageUrl('');
                }
            }
        };

        loadProfile();

        const handleProfileUpdated = (event) => {
            const updatedName = event?.detail?.name;
            const updatedPhoto = event?.detail?.photo;
            if (typeof updatedName === 'string' && updatedName.trim()) {
                setProfileName(updatedName.trim());
            }
            if (typeof updatedPhoto === 'string' && updatedPhoto.trim()) {
                setProfileImageUrl(updatedPhoto.trim());
            } else {
                loadProfile();
            }
        };

        window.addEventListener('refit:profile-updated', handleProfileUpdated);
        return () => {
            controller.abort();
            window.removeEventListener('refit:profile-updated', handleProfileUpdated);
        };
    }, [isLoggedIn, userName]);

    const unreadCount = notifications.filter((item) => item.isUnread).length;

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (notificationRef.current && !notificationRef.current.contains(event.target)) {
                setIsNotificationOpen(false);
            }
            if (profileRef.current && !profileRef.current.contains(event.target)) {
                setIsProfileOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setIsNotificationOpen(false);
                setIsProfileOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    const toggleNotification = () => {
        setIsNotificationOpen((prev) => !prev);
        setIsProfileOpen(false);
    };

    const toggleProfile = () => {
        setIsProfileOpen((prev) => !prev);
        setIsNotificationOpen(false);
    };

    const handleLogoClick = onLogoClick || (() => navigate(isLoggedIn ? '/student' : '/'));
    const handleLogoutClick = async () => {
        if (onLogoutClick) {
            await onLogoutClick();
        } else {
            await logoutAuthSession();
            navigate('/login');
        }
    };

    return (
        <header ref={headerRef} className={`refit-header${isLandingPage ? ' refit-header--landing' : ''}`}
            data-hidden={isLandingPage && headerHidden || undefined}>
            <div className="header-container">
                <div className="header-left">
                    <button
                        type="button"
                        onClick={handleLogoClick}
                        className="header-logo-link"
                        aria-label="Refit 홈으로 이동"
                        style={{ background: 'none', border: 'none', padding: 0 }}
                    >
                        <img src="/logo.svg" alt="Refit 로고" width="103" height="49" className="header-logo" />
                    </button>

                    {/* 로그인 전 헤더 메뉴 (Header · 로그인 전) */}
                    {!isLoggedIn && showServiceMenu && (
                        <nav className="header-prelog-nav" aria-label="메인 메뉴">
                            <Link className="header-prelog-link" to="/#overview">서비스 소개</Link>
                            <Link className="header-prelog-link" to="/#features">기능</Link>
                            <Link className="header-prelog-link" to="/#start">이용 방법</Link>
                            <Link className="header-prelog-link" to="/#ai">Refit AI</Link>
                            <Link className="header-prelog-link" to="/faq">FAQ</Link>
                        </nav>
                    )}
                </div>
                <div className="header-right">
                    {/* 로그인 전: 로그인 및 회원가입 버튼 */}
                    {!isLoggedIn ? (
                        <div className="header-auth-buttons">
                            <Link to="/login" className="header-login-btn" onClick={onLoginClick ? event => { event.preventDefault(); onLoginClick(); } : undefined}>로그인</Link>
                            <Link to="/signup" className="header-signup-btn" onClick={onSignupClick ? event => { event.preventDefault(); onSignupClick(); } : undefined}>회원가입</Link>
                        </div>
                    ) : (
                        /* 로그인 후: 알림 아이콘 & 프로필 아바타 */
                        <>
                            {/* 알림 아이콘 & 팝업 */}
                            <div className="header-action-wrapper" ref={notificationRef}>
                                <button
                                    type="button"
                                    className={`header-icon-btn notification-btn ${isNotificationOpen ? 'active' : ''}`}
                                    onClick={toggleNotification}
                                    aria-label={unreadCount > 0 ? '읽지 않은 알림 있음' : '알림 확인'}
                                    aria-expanded={isNotificationOpen}
                                >
                                    <img src={bellIcon} alt="알림 아이콘" className="header-bell-icon" />
                                    {unreadCount > 0 && <span className="header-bell-badge" />}
                                </button>

                                {isNotificationOpen && (
                                    <div className="popup-card notification-popup" role="dialog" aria-label="알림 목록">
                                        <div className="notification-popup-header">
                                            <span className="notification-popup-title">알림</span>
                                            {notifications.length > 0 && unreadCount > 0 && (
                                                <button
                                                    type="button"
                                                    className="mark-all-read-btn"
                                                    disabled={actionPending}
                                                    onClick={() => markRead()}
                                                >
                                                    모두 읽음
                                                </button>
                                            )}
                                        </div>
                                        {loadFailed && (
                                            <div className="notification-status" role="status">
                                                알림을 불러오지 못했습니다.
                                                <button
                                                    type="button"
                                                    className="mark-all-read-btn notification-retry-btn"
                                                    onClick={refresh}
                                                >
                                                    다시 시도
                                                </button>
                                            </div>
                                        )}
                                        {actionError && (
                                            <div className="notification-status" role="status">
                                                {actionError}
                                            </div>
                                        )}
                                        <div className="notification-list">
                                            {notifications.map((item) => {
                                                const displayedTime = formatRelativeTime(item.createdAt);
                                                return (
                                                    <div className="notification-item" key={item.id}>
                                                        <div className="notification-item-row">
                                                            <button
                                                                type="button"
                                                                className="notification-read-btn"
                                                                disabled={actionPending || !item.isUnread}
                                                                onClick={() => markRead(item.id)}
                                                            >
                                                                <span className={`unread-dot ${item.isUnread ? 'visible' : 'hidden'}`} aria-hidden="true" />
                                                                <span className="notification-item-content">
                                                                    <span className="notification-item-top">
                                                                        <span className="notification-item-title">{item.title}</span>
                                                                        {displayedTime && (
                                                                            <span className="notification-item-time">{displayedTime}</span>
                                                                        )}
                                                                    </span>
                                                                    <span className="notification-item-desc">{item.description}</span>
                                                                </span>
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className="notification-delete-btn"
                                                                disabled={actionPending}
                                                                onClick={() => remove(item.id)}
                                                                aria-label="알림 삭제"
                                                            >
                                                                ×
                                                            </button>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                            {!loadFailed && notifications.length === 0 && (
                                                <div className="notification-status" role="status">
                                                    {loaded ? '새로운 알림이 없습니다.' : '알림을 불러오는 중입니다.'}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* 프로필 아이콘 & 팝업 */}
                            <div className="header-action-wrapper" ref={profileRef}>
                                <button
                                    type="button"
                                    className={`header-icon-btn profile-btn ${isProfileOpen ? 'active' : ''}`}
                                    onClick={toggleProfile}
                                    aria-label="사용자 프로필"
                                    aria-expanded={isProfileOpen}
                                >
                                    {profileImageUrl ? (
                                        <img
                                            src={profileImageUrl}
                                            alt="프로필 사진"
                                            className="header-profile-icon has-photo"
                                            onError={() => setProfileImageUrl('')}
                                        />
                                    ) : (
                                        <DefaultProfileAvatar className="header-profile-icon" />
                                    )}
                                </button>

                                {isProfileOpen && (
                                    <div className="popup-card profile-popup" role="dialog" aria-label="프로필 메뉴">
                                        <div className="profile-popup-header">
                                            <span className="profile-popup-name">{profileName}</span>
                                        </div>
                                        <div className="profile-popup-divider" />
                                        <ul className="profile-popup-menu">
                                            <li>
                                                <button
                                                    type="button"
                                                    className="profile-menu-item"
                                                    onClick={() => {
                                                        setIsProfileOpen(false);
                                                        navigate('/personal-info');
                                                    }}
                                                >
                                                    정보수정
                                                </button>
                                            </li>
                                            <li>
                                                <button
                                                    type="button"
                                                    className="profile-menu-item"
                                                    onClick={() => {
                                                        setIsProfileOpen(false);
                                                        handleLogoutClick();
                                                    }}
                                                >
                                                    로그아웃
                                                </button>
                                            </li>
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;
