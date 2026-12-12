"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ClickOutside from "@/components/ClickOutside";
import { NotificationAPIService } from "@/api";
import { NotificationItem } from "@/types";
import { apiErrorMessage } from "@/utils/helpers";

const LIST_LIMIT = 20;

const formatNotificationDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const trackHref = (item: NotificationItem) =>
  item.type === "document" && item.referenceId
    ? `/document-tracking/${encodeURIComponent(item.referenceId)}`
    : null;

const DropdownNotification = () => {
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const latestRequest = useRef(0);

  const loadUnreadCount = useCallback(async () => {
    try {
      const result = await new NotificationAPIService().getUnreadCount();
      setUnreadCount(Number(result?.unreadCount) || 0);
    } catch {
      // A failed count only hides the dot.
      setUnreadCount(0);
    }
  }, []);

  const loadNotifications = useCallback(async () => {
    const requestId = ++latestRequest.current;
    setLoading(true);
    setError(null);
    try {
      const list = await new NotificationAPIService().getNotifications({ limit: LIST_LIMIT, offset: 0 });
      if (requestId !== latestRequest.current) return;
      setItems(Array.isArray(list) ? list : []);
    } catch (err) {
      if (requestId !== latestRequest.current) return;
      setError(apiErrorMessage(err, "Could not load notifications."));
    } finally {
      if (requestId === latestRequest.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUnreadCount();
  }, [loadUnreadCount]);

  const toggleDropdown = () => {
    const next = !dropdownOpen;
    setDropdownOpen(next);
    if (next) {
      loadNotifications();
      loadUnreadCount();
    }
  };

  const handleItemClick = async (item: NotificationItem) => {
    const href = trackHref(item);
    if (href) {
      setDropdownOpen(false);
      router.push(href);
    }
    if (item.isRead) return;

    setItems((current) => current.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)));
    setUnreadCount((count) => Math.max(0, count - 1));
    try {
      await new NotificationAPIService().markRead(item.id);
    } catch {
      setItems((current) => current.map((n) => (n.id === item.id ? { ...n, isRead: false } : n)));
      setUnreadCount((count) => count + 1);
    }
  };

  const handleMarkAllRead = async () => {
    const previousItems = items;
    const previousCount = unreadCount;
    setItems((current) => current.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
    try {
      await new NotificationAPIService().markAllRead();
    } catch (err) {
      setItems(previousItems);
      setUnreadCount(previousCount);
      setError(apiErrorMessage(err, "Could not mark notifications as read."));
    }
  };

  return (
    <ClickOutside onClick={() => setDropdownOpen(false)} className="relative">
      <li>
        <button
          type="button"
          onClick={toggleDropdown}
          aria-label="Notifications"
          aria-expanded={dropdownOpen}
          className="relative flex h-8.5 w-8.5 items-center justify-center rounded-full border-[0.5px] border-stroke bg-gray hover:text-primary dark:border-strokedark dark:bg-meta-4 dark:text-white"
        >
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 right-0 z-1 inline h-2 w-2 rounded-full bg-meta-1">
              <span className="absolute -z-1 inline-flex h-full w-full animate-ping rounded-full bg-meta-1 opacity-75"></span>
            </span>
          )}

          <svg
            className="fill-current duration-300 ease-in-out"
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M16.1999 14.9343L15.6374 14.0624C15.5249 13.8937 15.4687 13.7249 15.4687 13.528V7.67803C15.4687 6.01865 14.7655 4.47178 13.4718 3.31865C12.4312 2.39053 11.0812 1.7999 9.64678 1.6874V1.1249C9.64678 0.787402 9.36553 0.478027 8.9999 0.478027C8.6624 0.478027 8.35303 0.759277 8.35303 1.1249V1.65928C8.29678 1.65928 8.24053 1.65928 8.18428 1.6874C4.92178 2.05303 2.4749 4.66865 2.4749 7.79053V13.528C2.44678 13.8093 2.39053 13.9499 2.33428 14.0343L1.7999 14.9343C1.63115 15.2155 1.63115 15.553 1.7999 15.8343C1.96865 16.0874 2.2499 16.2562 2.55928 16.2562H8.38115V16.8749C8.38115 17.2124 8.6624 17.5218 9.02803 17.5218C9.36553 17.5218 9.6749 17.2405 9.6749 16.8749V16.2562H15.4687C15.778 16.2562 16.0593 16.0874 16.228 15.8343C16.3968 15.553 16.3968 15.2155 16.1999 14.9343ZM3.23428 14.9905L3.43115 14.653C3.5999 14.3718 3.68428 14.0343 3.74053 13.6405V7.79053C3.74053 5.31553 5.70928 3.23428 8.3249 2.95303C9.92803 2.78428 11.503 3.2624 12.6562 4.2749C13.6687 5.1749 14.2312 6.38428 14.2312 7.67803V13.528C14.2312 13.9499 14.3437 14.3437 14.5968 14.7374L14.7655 14.9905H3.23428Z"
              fill=""
            />
          </svg>
        </button>

        {dropdownOpen && (
          <div className="absolute -right-27 mt-2.5 flex h-90 w-75 flex-col rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark sm:right-0 sm:w-80">
            <div className="flex items-center justify-between px-4.5 py-3">
              <h5 className="text-sm font-medium text-bodydark2">Notifications</h5>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Mark all as read
                </button>
              )}
            </div>

            {loading ? (
              <div className="flex flex-1 items-center justify-center border-t border-stroke dark:border-strokedark" role="status">
                <span className="h-6 w-6 animate-spin rounded-full border-2 border-solid border-primary border-t-transparent"></span>
                <span className="sr-only">Loading notifications</span>
              </div>
            ) : error ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-2 border-t border-stroke px-4.5 text-center dark:border-strokedark" role="alert">
                <p className="text-sm text-meta-1">{error}</p>
                <button
                  type="button"
                  onClick={loadNotifications}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Retry
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-1 items-center justify-center border-t border-stroke dark:border-strokedark">
                <p className="text-sm">No notifications yet</p>
              </div>
            ) : (
              <ul className="flex h-auto flex-col overflow-y-auto">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleItemClick(item)}
                      className={`flex w-full flex-col gap-2.5 border-t border-stroke px-4.5 py-3 text-left hover:bg-gray-2 dark:border-strokedark dark:hover:bg-meta-4 ${
                        item.isRead ? "" : "bg-gray-2 dark:bg-meta-4"
                      }`}
                    >
                      <p className="flex items-start gap-2 text-sm">
                        {!item.isRead && (
                          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Unread"></span>
                        )}
                        <span>
                          <span className="font-medium text-black dark:text-white">{item.title}</span>{" "}
                          {item.message}
                        </span>
                      </p>
                      <p className="text-xs">{formatNotificationDate(item.createdAt)}</p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </li>
    </ClickOutside>
  );
};

export default DropdownNotification;
