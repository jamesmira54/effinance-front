import { NotificationItem, NotificationListParams, UnreadCount } from "@/types";
import AxiosAPI from "./axios-api";

interface NotificationAPI {
    getNotifications: (params: NotificationListParams) => Promise<NotificationItem[]>;
    getUnreadCount: () => Promise<UnreadCount>;
    markRead: (id: string) => Promise<NotificationItem>;
    markAllRead: () => Promise<unknown>;
}

export default class NotificationAPIService extends AxiosAPI implements NotificationAPI {
    private static _instance: NotificationAPIService;

    constructor() {
        super({ resourcePath: "/api/v1/notifications" });
        if (NotificationAPIService._instance) {
            return NotificationAPIService._instance;
        }
        NotificationAPIService._instance = this;
    }

    async getNotifications({ limit, offset }: NotificationListParams): Promise<NotificationItem[]> {
        return this.get({ params: { limit, offset } });
    }

    async getUnreadCount(): Promise<UnreadCount> {
        return this.get({ path: "/unread-count" });
    }

    async markRead(id: string): Promise<NotificationItem> {
        return this.put({ path: `/${encodeURIComponent(id)}/read` });
    }

    async markAllRead(): Promise<unknown> {
        return this.put({ path: "/read-all" });
    }
}
