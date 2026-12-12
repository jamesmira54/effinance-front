export type NotificationType = "announcement" | "application" | "schedule" | "system" | "document";

export interface NotificationItem {
    id: string;
    title: string;
    message: string;
    // The backend types this as a plain string; unknown values are treated as non-navigating.
    type: NotificationType | string;
    referenceId: string | null;
    isRead: boolean;
    createdAt: string;
}

export interface UnreadCount {
    unreadCount: number;
}

export interface NotificationListParams {
    limit: number;
    offset: number;
}
