
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type NotificationItem = {
  id: number;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  orderId: number | null;
  quoteId: string | null;
};

export default function NotificationBell() {
  const router = useRouter();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [loading, setLoading] = useState(false);

  const knownIds = useRef<Set<number> | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const soundEnabledRef = useRef(false);

  const playSound = useCallback(() => {
    if (!soundEnabledRef.current) return;

    try {
      const context = audioContextRef.current;

      if (!context || context.state !== "running") return;

      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(880, context.currentTime);

      gain.gain.setValueAtTime(0.0001, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.07,
        context.currentTime + 0.02
      );
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        context.currentTime + 0.22
      );

      oscillator.connect(gain);
      gain.connect(context.destination);

      oscillator.start();
      oscillator.stop(context.currentTime + 0.23);
    } catch (error) {
      console.error("Notification sound error:", error);
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const response = await fetch("/api/notifications", {
        cache: "no-store",
        credentials: "same-origin",
      });

      if (!response.ok) return;

      const data = await response.json();
      const items: NotificationItem[] = data.notifications ?? [];

      if (knownIds.current === null) {
        // Usipige mlio kwa notifications za zamani wakati wa kwanza.
        knownIds.current = new Set(items.map((item) => item.id));
      } else {
        const newItems = items.filter(
          (item) => !knownIds.current!.has(item.id)
        );

        if (newItems.length > 0) {
          playSound();
        }

        items.forEach((item) => knownIds.current!.add(item.id));
      }

      setNotifications(items);
      setUnreadCount(Number(data.unreadCount ?? 0));
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    }
  }, [playSound]);

  useEffect(() => {
    void fetchNotifications();

    const interval = window.setInterval(() => {
      void fetchNotifications();
    }, 15000);

    return () => window.clearInterval(interval);
  }, [fetchNotifications]);

  useEffect(() => {
    return () => {
      void audioContextRef.current?.close();
    };
  }, []);

  async function enableSound() {
    try {
      const AudioContextClass =
        window.AudioContext ||
        (
          window as typeof window & {
            webkitAudioContext?: typeof AudioContext;
          }
        ).webkitAudioContext;

      if (!AudioContextClass) {
        alert("Browser hii haiungi mkono mlio wa notifications.");
        return;
      }

      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContextClass();
      }

      if (audioContextRef.current.state === "suspended") {
        await audioContextRef.current.resume();
      }

      soundEnabledRef.current = true;
      setSoundEnabled(true);

      // Mlio wa majaribio.
      const context = audioContextRef.current;
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = "sine";
      oscillator.frequency.value = 660;
      gain.gain.value = 0.04;

      oscillator.connect(gain);
      gain.connect(context.destination);

      oscillator.start();
      oscillator.stop(context.currentTime + 0.12);
    } catch (error) {
      console.error("Unable to enable notification sound:", error);
      alert("Imeshindwa kuwasha mlio. Jaribu tena.");
    }
  }

  async function markAsRead(id: number) {
    const notification = notifications.find((item) => item.id === id);

    if (!notification || notification.isRead) return;

    // Sasisha UI mara moja.
    setNotifications((current) =>
      current.map((item) =>
        item.id === id ? { ...item, isRead: true } : item
      )
    );

    setUnreadCount((count) => Math.max(0, count - 1));

    try {
      const response = await fetch(`/api/notifications/${id}/read`, {
        method: "PATCH",
        credentials: "same-origin",
      });

      if (!response.ok) {
        await fetchNotifications();
      }
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
      await fetchNotifications();
    }
  }

  async function handleNotificationClick(item: NotificationItem) {
    await markAsRead(item.id);

    if (item.type === "QUOTE_RECEIVED" && item.quoteId) {
      setOpen(false);

      router.push(
        `/admin/quotes?quoteId=${encodeURIComponent(item.quoteId)}`
      );

      return;
    }

    if (item.type.startsWith("ORDER") && item.orderId) {
      setOpen(false);
      router.push(`/admin/orders?orderId=${item.orderId}`);
    }
  }

  async function markAllAsRead() {
    const unread = notifications.filter((item) => !item.isRead);

    for (const item of unread) {
      await markAsRead(item.id);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((current) => !current);
          void fetchNotifications();
        }}
        className="relative inline-flex h-11 items-center gap-2 rounded-full border border-white/20 px-3 text-white transition hover:bg-white hover:text-[#4a2c20]"
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={open}
      >
        <span className="text-xl" aria-hidden="true">
          🔔
        </span>

        <span className="hidden lg:inline">Notifications</span>

        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-3 w-[min(90vw,380px)] overflow-hidden rounded-xl border border-[#d8b08a]/40 bg-white text-[#241812] shadow-2xl">
          <div className="flex items-center justify-between gap-3 border-b border-stone-200 p-4">
            <div>
              <h2 className="font-bold">Notifications</h2>
              <p className="text-xs text-stone-500">
                {unreadCount} hazijasomwa
              </p>
            </div>

            <button
              type="button"
              onClick={enableSound}
              className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                soundEnabled
                  ? "bg-green-100 text-green-800"
                  : "bg-[#f5f1eb] text-[#4a2c20]"
              }`}
            >
              {soundEnabled ? "🔊 Mlio umewashwa" : "🔔 Washa mlio"}
            </button>
          </div>

          {notifications.some((item) => !item.isRead) && (
            <div className="border-b border-stone-100 px-4 py-2 text-right">
              <button
                type="button"
                disabled={loading}
                onClick={async () => {
                  setLoading(true);

                  try {
                    await markAllAsRead();
                  } finally {
                    setLoading(false);
                  }
                }}
                className="text-xs font-semibold text-[#8a5a35] hover:underline disabled:opacity-50"
              >
                Soma zote
              </button>
            </div>
          )}

          <div className="max-h-[360px] overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="p-6 text-center text-sm text-stone-500">
                Hakuna notifications mpya.
              </p>
            ) : (
              notifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void handleNotificationClick(item)}
                  className={`block w-full border-b border-stone-100 p-4 text-left transition hover:bg-[#f5f1eb] ${
                    item.isRead ? "bg-white" : "bg-amber-50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-1 text-lg" aria-hidden="true">
                      {item.type.startsWith("ORDER")
                        ? "📦"
                        : item.type === "PAYMENT_RECEIVED"
                          ? "💳"
                          : item.type === "QUOTE_RECEIVED"
                            ? "📋"
                            : "📩"}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-2">
                        <span className="font-semibold">{item.title}</span>

                        {!item.isRead && (
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#8a5a35]" />
                        )}
                      </span>

                      <span className="mt-1 block text-sm text-stone-600">
                        {item.message}
                      </span>

                      <span className="mt-2 block text-xs text-stone-400">
                        {new Date(item.createdAt).toLocaleString()}
                      </span>

                      {(item.type === "QUOTE_RECEIVED" && item.quoteId) ||
                      (item.type.startsWith("ORDER") && item.orderId) ? (
                        <span className="mt-2 block text-xs font-semibold text-[#8a5a35]">
                          Fungua taarifa →
                        </span>
                      ) : null}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="border-t border-stone-200 p-3 text-center">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-sm font-semibold text-[#8a5a35] hover:underline"
            >
              Funga
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
