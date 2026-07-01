"use client";

import { useEffect, useState } from "react";
import { fetchApi } from "@/lib/api";
import { Loader2, Bell, MessageSquare, CheckCircle, BookOpen, AlertCircle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

import { useAuthStore } from "@/store/useAuthStore";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const { user } = useAuthStore();
  const currentUserId = user?.id;

  useEffect(() => {
    async function loadNotifications() {
      try {
        if (!currentUserId) return;
        const data = await fetchApi(`/notifications/${currentUserId}`);
        setNotifications(data);
      } catch (err) {
        console.error("Failed to load notifications:", err);
      } finally {
        setLoading(false);
      }
    }
    loadNotifications();
  }, [currentUserId]);

  const markAsRead = async (id: string) => {
    try {
      await fetchApi(`/notifications/${id}/read`, { method: "PUT" });
      setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (err) {
      console.error("Failed to mark as read:", err);
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await fetchApi(`/notifications/${id}`, { method: "DELETE" });
      setNotifications(notifications.filter(n => n.id !== id));
    } catch (err) {
      console.error("Failed to delete notification:", err);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "new_answer": return <MessageSquare className="h-5 w-5 text-blue-500" />;
      case "accepted_answer": return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "instructor_verified": return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "new_article": return <BookOpen className="h-5 w-5 text-orange-500" />;
      default: return <AlertCircle className="h-5 w-5 text-primary" />;
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-6">
      <div className="flex items-center justify-between pb-6 border-b">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground mt-1">Stay updated on your activity and community events.</p>
        </div>
        <Bell className="h-8 w-8 text-muted-foreground opacity-20" />
      </div>

      {loading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : notifications.length > 0 ? (
        <div className="flex flex-col gap-4">
          {notifications.map(notif => (
            <div 
              key={notif.id} 
              className={`flex items-start gap-4 p-4 border rounded-xl transition-colors ${notif.is_read ? 'bg-card opacity-70' : 'bg-primary/5 border-primary/20'}`}
            >
              <div className="mt-1 bg-background rounded-full p-2 border shadow-sm">
                {getIcon(notif.type)}
              </div>
              <div className="flex flex-col flex-1 min-w-0">
                <h4 className={`text-base ${notif.is_read ? 'font-medium' : 'font-semibold'}`}>
                  {notif.title}
                </h4>
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                  {notif.message}
                </p>
                <span className="text-xs text-muted-foreground mt-2">
                  {new Date(notif.created_at).toLocaleString()}
                </span>
              </div>
              <div className="flex flex-col items-end gap-2">
                {!notif.is_read && (
                  <Button variant="outline" size="sm" onClick={() => markAsRead(notif.id)}>
                    Mark Read
                  </Button>
                )}
                {notif.link && (
                  <Link href={notif.link}>
                    <Button variant="secondary" size="sm">View</Button>
                  </Link>
                )}
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => deleteNotification(notif.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-48 border rounded-xl border-dashed">
          <div className="bg-muted rounded-full p-4 mb-4">
            <Bell className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold">You're all caught up!</h3>
          <p className="text-muted-foreground text-sm">No new notifications at this time.</p>
        </div>
      )}
    </div>
  );
}
