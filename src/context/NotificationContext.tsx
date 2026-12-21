import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { NotificationRouteTarget } from "@/lib/notificationService";

export type NotificationLifecycleSource =
  | "foreground"
  | "response"
  | "cold-start";

export interface NotificationLogEntry {
  id: string;
  source: NotificationLifecycleSource;
  title: string;
  body: string;
  data: Record<string, unknown>;
  routedTo?: NotificationRouteTarget;
  receivedAt: string;
}

interface NotificationContextValue {
  expoPushToken: string | null;
  setExpoPushToken: (token: string | null) => void;
  lastScheduledId: string | null;
  setLastScheduledId: (id: string | null) => void;
  logs: NotificationLogEntry[];
  recordNotificationEvent: (
    entry: Omit<NotificationLogEntry, "id" | "receivedAt">,
  ) => void;
  clearLogs: () => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(
  null,
);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [lastScheduledId, setLastScheduledId] = useState<string | null>(null);
  const [logs, setLogs] = useState<NotificationLogEntry[]>([]);

  const recordNotificationEvent = useCallback(
    (entry: Omit<NotificationLogEntry, "id" | "receivedAt">) => {
      setLogs((current) => [
        {
          ...entry,
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          receivedAt: new Date().toLocaleTimeString("id-ID"),
        },
        ...current.slice(0, 19),
      ]);
    },
    [],
  );

  const clearLogs = useCallback(() => {
    setLogs([]);
  }, []);

  const value = useMemo(
    () => ({
      expoPushToken,
      setExpoPushToken,
      lastScheduledId,
      setLastScheduledId,
      logs,
      recordNotificationEvent,
      clearLogs,
    }),
    [
      expoPushToken,
      lastScheduledId,
      logs,
      recordNotificationEvent,
      clearLogs,
    ],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotifications harus digunakan di dalam NotificationProvider.",
    );
  }
  return context;
}
