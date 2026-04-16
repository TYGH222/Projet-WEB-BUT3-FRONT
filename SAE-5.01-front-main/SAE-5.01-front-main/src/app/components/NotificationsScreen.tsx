import React, { useEffect, useMemo, useState } from "react";
import {
  Bell,
  Utensils,
  Droplets,
  AlertCircle,
  CheckCircle2,
  Info,
  Heart,
  Trash2,
  MailOpen,
  Mail,
} from "lucide-react";

import { Switch } from "./ui/switch";
import { useAppSettings } from "../lib/settings";

interface Notification {
  id: number;
  type: "info" | "alert" | "success" | "help";
  title: string;
  message: string;
  time: string;
  icon: React.ComponentType<{ className?: string }>;
  read: boolean;
}

type Filter = "all" | "unread";

const STORAGE_KEY = "notifications_v1";

//Stocker le nombre de notifications pour la NavBar
function publishUnreadCount(count: number) {
  localStorage.setItem("notifications_unread_count", String(count));
  window.dispatchEvent(
    new CustomEvent("notifications:unread", { detail: { count } })
  );
}

const DEFAULT_NOTIFS: Notification[] = [
  {
    id: 1,
    type: "alert",
    title: "Service disponible maintenant",
    message: "Restos du Cœur ouvre dans 15 minutes près de vous",
    time: "Il y a 5 min",
    icon: Utensils,
    read: false,
  },
  {
    id: 2,
    type: "info",
    title: "Nouveau service proche",
    message: "Une douche solidaire mobile est installée Place de la Mairie",
    time: "Il y a 1h",
    icon: Droplets,
    read: false,
  },
  {
    id: 3,
    type: "success",
    title: "Confirmation",
    message: "Votre réservation pour l'accueil de nuit est confirmée",
    time: "Il y a 3h",
    icon: CheckCircle2,
    read: false,
  },
  {
    id: 4,
    type: "help",
    title: "Appel aux bénévoles",
    message: "Le Secours Populaire recherche 5 bénévoles pour samedi",
    time: "Hier",
    icon: Heart,
    read: false,
  },
  {
    id: 5,
    type: "alert",
    title: "Alerte météo",
    message: "Températures en baisse. Points d'accueil chaud disponibles",
    time: "Hier",
    icon: AlertCircle,
    read: false,
  },
  {
    id: 6,
    type: "info",
    title: "Mise à jour",
    message: "Les horaires de la Vestiboutique ont changé",
    time: "Il y a 2 jours",
    icon: Info,
    read: false,
  },
];

type PersistedNotification = Omit<Notification, "icon"> & {
  iconName:
    | "Utensils"
    | "Droplets"
    | "AlertCircle"
    | "CheckCircle2"
    | "Info"
    | "Heart";
};

const ICONS = {
  Utensils,
  Droplets,
  AlertCircle,
  CheckCircle2,
  Info,
  Heart,
} as const;

function toPersisted(n: Notification): PersistedNotification {
  const iconName = (Object.entries(ICONS).find(([, v]) => v === n.icon)?.[0] ??
    "Info") as PersistedNotification["iconName"];

  const { icon, ...rest } = n;
  return { ...rest, iconName };
}

function fromPersisted(p: PersistedNotification): Notification {
  return { ...p, icon: ICONS[p.iconName] ?? Info };
}

function loadNotifications(): Notification[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_NOTIFS;

    const parsed = JSON.parse(raw) as PersistedNotification[];
    if (!Array.isArray(parsed)) return DEFAULT_NOTIFS;

    return parsed.map(fromPersisted);
  } catch {
    return DEFAULT_NOTIFS;
  }
}

function saveNotifications(list: Notification[]) {
  try {
    const payload = list.map(toPersisted);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {}
}

export function NotificationsScreen() {
  const { settings, updateSettings } = useAppSettings();

  const [filter, setFilter] = useState<Filter>("all");

  const [notifications, setNotifications] = useState<Notification[]>(() =>
    loadNotifications()
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  useEffect(() => {
    saveNotifications(notifications);
    publishUnreadCount(unreadCount);
  }, [notifications, unreadCount]);

  const visibleNotifications = useMemo(() => {
    if (filter === "unread") return notifications.filter((n) => !n.read);
    return notifications;
  }, [notifications, filter]);

  const getNotificationStyle = (type: Notification["type"]) => {
    switch (type) {
      case "alert":
        return {
          iconBg: "bg-destructive",
          iconColor: "text-destructive-foreground",
        };
      case "success":
        return {
          iconBg: "bg-primary",
          iconColor: "text-primary-foreground",
        };
      case "help":
        return {
          iconBg: "bg-[#9333ea]",
          iconColor: "text-white",
        };
      default:
        return {
          iconBg: "bg-secondary",
          iconColor: "text-secondary-foreground",
        };
    }
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markAllAsUnread = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: false })));
  };

  const toggleRead = (id: number) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
    );
  };

  const deleteNotification = (id: number) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const toolbarBtn =
    "px-3 py-2 text-sm rounded-lg border border-border bg-card hover:bg-muted/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2";

  return (
    <div className="min-h-screen pb-6">
      <header className="bg-card border-b border-border px-6 py-4 mb-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="mb-1">Notifications</h1>

            {settings.notificationsEnabled ? (
              unreadCount > 0 ? (
                <p className="text-sm text-muted-foreground">
                  {unreadCount} {unreadCount === 1 ? "nouvelle" : "nouvelles"}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">Tout est à jour</p>
              )
            ) : (
              <p className="text-sm text-muted-foreground">
                Désactivées dans vos paramètres
              </p>
            )}
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              className={toolbarBtn}
              onClick={() => setFilter((f) => (f === "all" ? "unread" : "all"))}
              disabled={!settings.notificationsEnabled}
              title="Filtrer"
            >
              {filter === "unread" ? (
                <>
                  <MailOpen className="w-4 h-4" />
                  Voir toutes
                </>
              ) : (
                <>
                  <Mail className="w-4 h-4" />
                  Voir non lues
                </>
              )}
            </button>

            <button
              type="button"
              className={toolbarBtn}
              onClick={markAllAsRead}
              disabled={!settings.notificationsEnabled || unreadCount === 0}
              title="Tout marquer comme lu"
            >
              <MailOpen className="w-4 h-4" />
              Tout marquer lu
            </button>

            <button
              type="button"
              className={toolbarBtn}
              onClick={markAllAsUnread}
              disabled={
                !settings.notificationsEnabled || notifications.length === 0
              }
              title="Tout marquer comme non lu"
            >
              <Mail className="w-4 h-4" />
              Tout marquer non lu
            </button>
          </div>
        </div>
      </header>

      <main className="px-6">
        {settings.notificationsEnabled ? (
          visibleNotifications.length > 0 ? (
            <div className="space-y-3">
              {visibleNotifications.map((notification) => {
                const Icon = notification.icon;
                const style = getNotificationStyle(notification.type);

                return (
                  <div
                    key={notification.id}
                    className={`relative bg-card border rounded-2xl p-4 transition-all hover:shadow-md ${
                      notification.read ? "border-border" : "border-primary"
                    }`}
                  >
                    {!notification.read && (
                      <div className="absolute top-4 right-4 w-2 h-2 bg-primary rounded-full" />
                    )}

                    <div className="flex items-start gap-3 pr-10">
                      <div
                        className={`flex-shrink-0 w-12 h-12 ${style.iconBg} rounded-xl flex items-center justify-center`}
                      >
                        <Icon className={`w-6 h-6 ${style.iconColor}`} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h3 className="line-clamp-1">{notification.title}</h3>
                        </div>

                        <p className="text-sm text-muted-foreground leading-relaxed mb-2 line-clamp-2">
                          {notification.message}
                        </p>

                        <p className="text-xs text-muted-foreground">
                          {notification.time}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-border flex items-center justify-between gap-2">
                      <div className="flex gap-2">
                        {!notification.read && notification.type === "alert" ? (
                          <>
                            <button
                              type="button"
                              className="py-2 px-4 bg-primary text-primary-foreground rounded-lg text-sm hover:opacity-90 transition-opacity"
                            >
                              Voir plus
                            </button>
                            <button
                              type="button"
                              className="py-2 px-4 bg-muted text-foreground rounded-lg text-sm hover:bg-muted/80 transition-colors"
                            >
                              Plus tard
                            </button>
                          </>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            {notification.read ? "Lu" : "Non lu"}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className="p-2 rounded-lg hover:bg-muted/70 transition-colors"
                          onClick={() => toggleRead(notification.id)}
                          title={
                            notification.read ? "Marquer non lu" : "Marquer lu"
                          }
                        >
                          {notification.read ? (
                            <Mail className="w-4 h-4" />
                          ) : (
                            <MailOpen className="w-4 h-4" />
                          )}
                        </button>

                        <button
                          type="button"
                          className="p-2 rounded-lg hover:bg-muted/70 transition-colors"
                          onClick={() => deleteNotification(notification.id)}
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Bell className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="mb-2">
                {filter === "unread"
                  ? "Aucune notification non lue"
                  : "Aucune notification"}
              </h3>
              <p className="text-sm text-muted-foreground">
                Vous serez informé des nouveaux services et alertes
              </p>
            </div>
          )
        ) : (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Bell className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="mb-2">Notifications désactivées</h3>
            <p className="text-sm text-muted-foreground">
              Activez-les dans "Paramètres" pour recevoir des alertes.
            </p>
          </div>
        )}

        <div className="mt-8 bg-card border border-border rounded-2xl p-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <Bell className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="mb-2">Préférences de notifications</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-muted-foreground">
                    Activer les notifications
                  </span>
                  <Switch
                    checked={settings.notificationsEnabled}
                    onCheckedChange={(v) =>
                      updateSettings({ notificationsEnabled: v })
                    }
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-muted-foreground">
                    Vibrations
                  </span>
                  <Switch
                    checked={settings.vibrationsEnabled}
                    onCheckedChange={(v) =>
                      updateSettings({ vibrationsEnabled: v })
                    }
                    disabled={!settings.notificationsEnabled}
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-muted-foreground">Sons</span>
                  <Switch
                    checked={settings.soundsEnabled}
                    onCheckedChange={(v) => updateSettings({ soundsEnabled: v })}
                    disabled={!settings.notificationsEnabled}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}