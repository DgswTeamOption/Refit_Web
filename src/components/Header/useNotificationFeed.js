import { useEffect, useRef, useState } from 'react';
import {
    fetchNotifications,
    markAllNotificationsRead,
    markNotificationRead,
} from '../../api/notificationApi.js';

const EMPTY_FEED = {
    items: [],
    loaded: false,
    loadFailed: false,
    readFailed: false,
    markingRead: false,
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
        let markingRead = false;
        let revision = 0;

        const refresh = async () => {
            if (signal.aborted || fetching || markingRead) return;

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
                // Do not let an older list response overwrite a successful mark-as-read.
                if (!signal.aborted && revision !== requestRevision) void refresh();
            }
        };

        const markRead = async (id = null) => {
            if (signal.aborted || markingRead) return;

            markingRead = true;
            revision += 1;
            setFeed((prev) => ({ ...prev, markingRead: true, readFailed: false }));
            try {
                if (id === null) await markAllNotificationsRead(signal);
                else await markNotificationRead(id, signal);

                if (!signal.aborted) {
                    setFeed((prev) => ({
                        ...prev,
                        items: prev.items.map((item) => id === null || item.id === id
                            ? { ...item, isUnread: false }
                            : item),
                    }));
                }
            } catch {
                if (!signal.aborted) setFeed((prev) => ({ ...prev, readFailed: true }));
            } finally {
                markingRead = false;
                if (!signal.aborted) {
                    setFeed((prev) => ({ ...prev, markingRead: false }));
                    void refresh();
                }
            }
        };

        const refreshWhenVisible = () => {
            if (document.visibilityState === 'visible') void refresh();
        };

        actions.current = { refresh, markRead };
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
    };
}
