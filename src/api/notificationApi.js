import apiClient from './apiClient';

export const notificationApi = {
    getNotifications: ({ page = 0, size = 20, signal } = {}) =>
        apiClient.get('/notifications', {
            params: { page, size },
            signal,
        }),

    markAsRead: (notificationId) =>
        apiClient.patch(`/notifications/${notificationId}/read`),

    markAllAsRead: () =>
        apiClient.patch('/notifications/read-all'),

    deleteNotification: (notificationId) =>
        apiClient.delete(`/notifications/${notificationId}`),
};

export default notificationApi;
