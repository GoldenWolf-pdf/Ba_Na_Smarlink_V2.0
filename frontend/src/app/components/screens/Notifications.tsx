import { Bell, CheckCircle, AlertTriangle, Filter } from "lucide-react";
import { useState, useEffect } from "react";

type UserRole = "official" | "village-head" | "citizen";

interface NotificationsProps {
  userRole?: UserRole;
}

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  desc: string;
  time: string;
  unread: boolean;
  user: string;
}

const typeConfig = {
  success: { color: "#10B981", bg: "#ECFDF5", borderColor: "#6EE7B7", icon: CheckCircle },
  warning: { color: "#F59E0B", bg: "#FFFBEB", borderColor: "#FDE68A", icon: AlertTriangle },
  error: { color: "#EF4444", bg: "#FEF2F2", borderColor: "#FECACA", icon: AlertTriangle },
  info: { color: "#BE185D", bg: "#FDF2F8", borderColor: "#BFDBFE", icon: Bell },
};

export function Notifications({ userRole = "official" }: NotificationsProps) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Tất cả");

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/notifications`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;
  
  const canMarkRead = userRole !== "citizen";

  const markAsRead = async (id: string) => {
    if (!canMarkRead) return;
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/notifications/${id}/read`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, unread: false } : n));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const markAllAsRead = async () => {
    if (!canMarkRead || unreadCount === 0) return;
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/notifications/read-all`, {
        method: "PUT",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredNotifications = notifications.filter(n => {
    if (activeTab === "Chưa đọc") return n.unread;
    if (activeTab === "Thành công") return n.type === "success";
    if (activeTab === "Cảnh báo") return n.type === "warning";
    if (activeTab === "Lỗi") return n.type === "error";
    if (activeTab === "Thông tin") return n.type === "info";
    return true; // "Tất cả"
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl" style={{ color: "#111827", fontWeight: 700 }}>
            Thông báo
          </h1>
          <p style={{ color: "#6B7280", fontSize: "14px" }}>
            {unreadCount} thông báo chưa đọc
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium"
            style={{ background: "#F3F4F6", color: "#374151" }}
          >
            <Filter size={14} />
            Lọc
          </button>
          {canMarkRead && (
            <button
              onClick={markAllAsRead}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:opacity-90"
              style={{ background: "#FDF2F8", color: "#BE185D" }}
            >
              Đánh dấu tất cả đã đọc
            </button>
          )}
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {["Tất cả", "Chưa đọc", "Thành công", "Cảnh báo", "Lỗi", "Thông tin"].map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
              style={{
                background: isActive ? "#BE185D" : "#F3F4F6",
                color: isActive ? "white" : "#6B7280",
              }}
            >
              {tab}
              {tab === "Chưa đọc" && (
                <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-xs" style={{ background: "#EF4444", color: "white" }}>
                  {unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Timeline */}
      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-10 text-gray-500 text-sm">Đang tải thông báo...</div>
        ) : filteredNotifications.length === 0 ? (
          <div className="text-center py-10 text-gray-500 text-sm">Không có thông báo nào.</div>
        ) : (
          filteredNotifications.map((n, i) => {
            const config = typeConfig[n.type as keyof typeof typeConfig] || typeConfig.info;
            const Icon = config.icon;
            return (
              <div
                key={n.id}
                className="flex gap-4"
              >
                <div className="flex flex-col items-center">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: config.bg, border: `1.5px solid ${config.borderColor}` }}
                  >
                    <Icon size={16} style={{ color: config.color }} />
                  </div>
                  {i < filteredNotifications.length - 1 && (
                    <div className="w-px flex-1 mt-1" style={{ background: "#E5E7EB", minHeight: "16px" }} />
                  )}
                </div>
                <div
                  className="flex-1 bg-white rounded-2xl p-4 mb-3 transition-all cursor-pointer"
                  style={{
                    boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
                    border: n.unread ? `1.5px solid ${config.borderColor}` : "1px solid #F3F4F6",
                    background: n.unread ? config.bg : "white",
                    opacity: n.unread ? 1 : 0.85,
                  }}
                  onClick={() => n.unread && markAsRead(n.id)}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 16px rgba(0,0,0,0.08)")}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.boxShadow = "0 1px 8px rgba(0,0,0,0.06)")}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {n.unread && (
                          <span className="w-2 h-2 rounded-full" style={{ background: config.color }} />
                        )}
                        <span className="font-semibold text-sm" style={{ color: "#111827" }}>
                          {n.title}
                        </span>
                      </div>
                      <p style={{ color: "#6B7280", fontSize: "13px", lineHeight: 1.5 }}>
                        {n.desc}
                      </p>
                      <div className="flex items-center gap-3 mt-2">
                        <span style={{ color: "#9CA3AF", fontSize: "12px" }}>🕒 {n.time}</span>
                        <span style={{ color: "#9CA3AF", fontSize: "12px" }}>👤 {n.user}</span>
                      </div>
                    </div>
                    {n.unread && (
                      <span
                        className="ml-4 px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0"
                        style={{ background: config.color, color: "white" }}
                      >
                        Mới
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
