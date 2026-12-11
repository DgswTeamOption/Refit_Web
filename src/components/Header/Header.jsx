import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Header.css';
import bellIcon from '../../assets/bell.svg';
import notificationApi from '../../api/notificationApi';
import { fetchCurrentUserProfile, isAuthenticatedSession, logoutAuthSession } from '../../utils/auth';
import { resolveImageUrl } from '../../utils/imageUrl.js';

const NOTIFICATION_TYPE_LABELS = {
    ABSENCE: '결석 알림',
    ABSENCE_REQUEST: '결석 신청',
    ABSENCE_APPROVED: '결석 승인',
    ABSENCE_REJECTED: '결석 거절',
    MAKEUP: '보강 알림',
    MAKEUP_REQUEST: '보강 신청',
    MAKEUP_APPROVED: '보강 승인',
    MAKEUP_REJECTED: '보강 거절',
    NOTICE: '공지사항',
    ATTENDANCE: '출결 알림',
};

function formatNotificationType(type) {
    if (!type) return '알림';
    const key = String(type).trim().toUpperCase();
    return NOTIFICATION_TYPE_LABELS[key] || type;
}

function formatRelativeTime(isoString) {
    if (!isoString) return '';
    const date = new Date(isoString);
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

function mapNotificationFromApi(item) {
    return {
        id: item.notificationId ?? item.id,
        title: formatNotificationType(item.notificationType),
        description: item.message || '',
        createdAt: formatRelativeTime(item.createdAt),
        isUnread: item.isRead === false,
    };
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
    initialNotifications = [],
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
    const [notifications, setNotifications] = useState(initialNotifications);
    const [isLoadingNotifications, setIsLoadingNotifications] = useState(false);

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

    const fetchNotifications = async (signal) => {
        if (!isLoggedIn) return;
        setIsLoadingNotifications(true);
        try {
            const pageData = await notificationApi.getNotifications({ page: 0, size: 20, signal });
            const list = Array.isArray(pageData?.content)
                ? pageData.content
                : Array.isArray(pageData)
                    ? pageData
                    : [];
            setNotifications(list.map(mapNotificationFromApi));
        } catch {
            // 알림 조회 실패 시 기존 목록 유지
        } finally {
            setIsLoadingNotifications(false);
        }
    };

    useEffect(() => {
        if (!isLoggedIn) return undefined;

        const controller = new AbortController();
        fetchNotifications(controller.signal);

        return () => controller.abort();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isLoggedIn]);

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
        const nextOpen = !isNotificationOpen;
        setIsNotificationOpen(nextOpen);
        setIsProfileOpen(false);
        if (nextOpen) {
            fetchNotifications();
        }
    };

    const toggleProfile = () => {
        setIsProfileOpen((prev) => !prev);
        setIsNotificationOpen(false);
    };

    const handleMarkAllRead = async () => {
        if (unreadCount === 0) return;
        setNotifications((prev) => prev.map((item) => ({ ...item, isUnread: false })));
        try {
            await notificationApi.markAllAsRead();
        } catch {
            fetchNotifications();
        }
    };

    const handleNotificationClick = async (notification) => {
        if (!notification?.isUnread) return;
        setNotifications((prev) =>
            prev.map((item) => (item.id === notification.id ? { ...item, isUnread: false } : item))
        );
        try {
            await notificationApi.markAsRead(notification.id);
        } catch {
            fetchNotifications();
        }
    };

    const handleDeleteNotification = async (event, id) => {
        event.stopPropagation();
        setNotifications((prev) => prev.filter((item) => item.id !== id));
        try {
            await notificationApi.deleteNotification(id);
        } catch {
            fetchNotifications();
        }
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
                                    aria-label="알림 확인"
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
                                                    onClick={handleMarkAllRead}
                                                >
                                                    모두 읽음
                                                </button>
                                            )}
                                        </div>
                                        <div className="notification-list">
                                            {isLoadingNotifications && notifications.length === 0 ? (
                                                <div className="notification-empty">
                                                    알림을 불러오는 중...
                                                </div>
                                            ) : notifications.length > 0 ? (
                                                notifications.map((item) => (
                                                    <div
                                                        key={item.id}
                                                        className={`notification-item ${item.isUnread ? 'unread' : ''}`}
                                                        onClick={() => handleNotificationClick(item)}
                                                        role="button"
                                                        tabIndex={0}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter' || e.key === ' ') {
                                                                handleNotificationClick(item);
                                                            }
                                                        }}
                                                    >
                                                        <div className="notification-item-row">
                                                            <span className={`unread-dot ${item.isUnread ? 'visible' : 'hidden'}`} />
                                                            <div className="notification-item-content">
                                                                <div className="notification-item-top">
                                                                    <span className="notification-item-title">{item.title}</span>
                                                                    {item.createdAt && (
                                                                        <span className="notification-item-time">{item.createdAt}</span>
                                                                    )}
                                                                </div>
                                                                <p className="notification-item-desc">{item.description}</p>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                className="notification-delete-btn"
                                                                onClick={(e) => handleDeleteNotification(e, item.id)}
                                                                aria-label="알림 삭제"
                                                            >
                                                                ×
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="notification-empty">
                                                    새로운 알림이 없습니다.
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
