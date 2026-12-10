import apiClient from './apiClient.js';

const NOTIFICATIONS_PATH = '/notifications';
const TYPES = new Map([
    ['0', '보강 제안'],
    ['1', '보강 승인'],
    ['2', '보강 거절'],
    ['3', '새 공지'],
    ['4', '수업 일정 변경'],
    ['5', '보강 신청 취소'],
]);

function parseNotification(item) {
    const id = typeof item?.notificationId === 'number'
        ? Number.isSafeInteger(item.notificationId) ? String(item.notificationId) : ''
        : item?.notificationId;

    if (typeof id !== 'string' || !/^[1-9]\d*$/.test(id)
        || typeof item.message !== 'string' || typeof item.isRead !== 'boolean') {
        throw new Error('알림 응답 형식이 올바르지 않습니다.');
    }

    return {
        id,
        title: TYPES.get(String(item.notificationType)) ?? '알림',
        description: item.message,
        isUnread: !item.isRead,
    };
}

export async function fetchNotifications(signal) {
    const page = await apiClient.get(NOTIFICATIONS_PATH, {
        signal,
        params: { page: 0, size: 20 },
    });
    if (!Array.isArray(page?.content)) {
        throw new Error('알림 목록 응답 형식이 올바르지 않습니다.');
    }
    return page.content.map(parseNotification);
}

export async function markNotificationRead(id, signal) {
    if (typeof id !== 'string' || !/^[1-9]\d*$/.test(id)) {
        throw new Error('유효한 알림이 아닙니다.');
    }
    const item = parseNotification(
        await apiClient.patch(`${NOTIFICATIONS_PATH}/${id}/read`, undefined, { signal }),
    );
    if (item.id !== id || item.isUnread) throw new Error('알림 읽음 상태를 확인할 수 없습니다.');
}

export async function markAllNotificationsRead(signal) {
    const result = await apiClient.patch(`${NOTIFICATIONS_PATH}/read-all`, undefined, { signal });
    if (!Number.isInteger(result?.updatedCount) || result.updatedCount < 0) {
        throw new Error('알림 읽음 상태를 확인할 수 없습니다.');
    }
}
