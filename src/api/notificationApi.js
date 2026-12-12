import apiClient from './apiClient.js';

const NOTIFICATIONS_PATH = '/notifications';
const TYPES = new Map([
    ['0', '보강 제안'],
    ['1', '보강 승인'],
    ['2', '보강 거절'],
    ['3', '새 공지'],
    ['4', '수업 일정 변경'],
    ['5', '보강 신청 취소'],
    ['ABSENCE', '결석 알림'],
    ['ABSENCE_REQUEST', '결석 신청'],
    ['ABSENCE_APPROVED', '결석 승인'],
    ['ABSENCE_REJECTED', '결석 거절'],
    ['MAKEUP', '보강 알림'],
    ['MAKEUP_REQUEST', '보강 신청'],
    ['MAKEUP_APPROVED', '보강 승인'],
    ['MAKEUP_REJECTED', '보강 거절'],
    ['NOTICE', '공지사항'],
    ['ATTENDANCE', '출결 알림'],
]);

function isValidNotificationId(id) {
    return typeof id === 'string' && /^[1-9]\d*$/.test(id);
}

function parseNotification(item) {
    const rawId = item?.notificationId ?? item?.id;
    const id = Number.isSafeInteger(rawId) ? String(rawId) : rawId;

    if (!isValidNotificationId(id) || typeof item.message !== 'string' || typeof item.isRead !== 'boolean') {
        throw new Error('알림 응답 형식이 올바르지 않습니다.');
    }

    return {
        id,
        title: TYPES.get(String(item.notificationType ?? '').trim().toUpperCase()) ?? '알림',
        description: item.message,
        createdAt: item.createdAt,
        isUnread: !item.isRead,
    };
}

export async function fetchNotifications(signal) {
    const page = await apiClient.get(NOTIFICATIONS_PATH, {
        signal,
        params: { page: 0, size: 20 },
    });
    const items = Array.isArray(page) ? page : page?.content;
    if (!Array.isArray(items)) {
        throw new Error('알림 목록 응답 형식이 올바르지 않습니다.');
    }
    return items.map(parseNotification);
}

export async function markNotificationRead(id, signal) {
    if (!isValidNotificationId(id)) {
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

export async function deleteNotification(id, signal) {
    if (!isValidNotificationId(id)) {
        throw new Error('유효한 알림이 아닙니다.');
    }
    await apiClient.delete(`${NOTIFICATIONS_PATH}/${id}`, { signal });
}
