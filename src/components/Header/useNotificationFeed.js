import { useEffect, useRef, useState } from 'react';
import {
    deleteNotification,
    fetchNotifications,
    markAllNotificationsRead,
    markNotificationRead,
} from '../../api/notificationApi.js';

const EMPTY_FEED = {
    items: [],
    loaded: false,
    loadFailed: false,
    actionError: '',
    actionPending: false,
};

export default function useNotificationFeed(enabled, open) {
    const [feed, setFeed] = useState(EMPTY_FEED);
    const actions = useRef(null);

    useEffect(() => {
        setFeed(EMPTY_FEED);
        if (!enabled) return undefined;

        const controller = new AbortController();
        const { signal } = controller;
        let fetching = false;
        let actionPending = false;
        let revision = 0;

        const refresh = async () => {
            if (signal.aborted || fetching || actionPending) return;

            fetching = true;
            const requestRevision = revision;
            setFeed((prev) => prev.loadFailed ? { ...prev, loadFailed: false } : prev);
            try {
                const items = await fetchNotifications(signal);
                if (!signal.aborted && revision === requestRevision) {
                    setFeed((prev) => ({ ...prev, items, loaded: true, loadFailed: false }));
                }
            } catch {
                if (!signal.aborted && revision === requestRevision) {
                    setFeed((prev) => ({ ...prev, loadFailed: true }));
                }
            } finally {
                fetching = false;
                // 읽음이나 삭제 전에 시작한 조회 결과는 버린다.
                if (!signal.aborted && revision !== requestRevision) void refresh();
            }
        };

        const updateFeed = async (request, updateItems, errorMessage) => {
            if (signal.aborted || actionPending) return;

            actionPending = true;
            revision += 1;
            setFeed((prev) => ({ ...prev, actionPending: true, actionError: '' }));
            try {
                await request();

                if (!signal.aborted) {
                    setFeed((prev) => ({ ...prev, items: updateItems(prev.items) }));
                }
            } catch {
                if (!signal.aborted) setFeed((prev) => ({ ...prev, actionError: errorMessage }));
            } finally {
                actionPending = false;
                if (!signal.aborted) {
                    setFeed((prev) => ({ ...prev, actionPending: false }));
                    void refresh();
                }
            }
        };

        const markRead = (id = null) => updateFeed(
            () => id === null ? markAllNotificationsRead(signal) : markNotificationRead(id, signal),
            (items) => items.map((item) => id === null || item.id === id
                ? { ...item, isUnread: false }
                : item),
            '읽음 처리에 실패했습니다. 다시 시도해 주세요.',
        );

        const remove = (id) => updateFeed(
            () => deleteNotification(id, signal),
            (items) => items.filter((item) => item.id !== id),
            '알림 삭제에 실패했습니다. 다시 시도해 주세요.',
        );

        const refreshWhenVisible = () => {
            if (document.visibilityState === 'visible') void refresh();
        };

        actions.current = { refresh, markRead, remove };
        void refresh();
        const intervalId = window.setInterval(refreshWhenVisible, 30_000);
        window.addEventListener('focus', refreshWhenVisible);
        document.addEventListener('visibilitychange', refreshWhenVisible);
        return () => {
            controller.abort();
            window.clearInterval(intervalId);
            window.removeEventListener('focus', refreshWhenVisible);
            document.removeEventListener('visibilitychange', refreshWhenVisible);
            actions.current = null;
        };
    }, [enabled]);

    useEffect(() => {
        if (open) void actions.current?.refresh();
    }, [open]);

    return {
        ...feed,
        refresh: () => void actions.current?.refresh(),
        markRead: (id) => void actions.current?.markRead(id),
        remove: (id) => void actions.current?.remove(id),
    };
}
