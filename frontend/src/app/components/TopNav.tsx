import { Search, Bell, MessageSquare, ChevronDown, Sun, Settings, LogOut, User, X } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { API_BASE_URL } from "@/config/api";

import { Screen, UserRole } from "@/app/types";

interface TopNavProps {
  onNavigate: (screen: Screen) => void;
  userRole: UserRole;
  currentUser?: any;
  onLogout: () => void;
}

const roleInfo = {
  official: {
    name: "Nguyễn Văn A",
    initials: "NVA",
    role: "Cán bộ Xã",
    badge: { bg: "#FDF2F8", color: "#BE185D" },
    avatar: "#BE185D",
  },
  "village-head": {
    name: "Nguyễn Thị B",
    initials: "NTB",
    role: "Tổ trưởng Thôn 2",
    badge: { bg: "#F5F3FF", color: "#7C3AED" },
    avatar: "#7C3AED",
  },
  citizen: {
    name: "Nguyễn Văn C",
    initials: "NVC",
    role: "Người dân",
    badge: { bg: "#EFF6FF", color: "#2563EB" },
    avatar: "#2563EB",
  },
};

const searchSuggestions = [
  { type: "Nhiệm vụ", label: "Thống kê hộ nghèo Q2/2026", status: "Đang thực hiện", screen: "tasks" as Screen },
  { type: "Nhiệm vụ", label: "Báo cáo dân số tháng 6/2026", status: "Quá hạn", screen: "tasks" as Screen },
  { type: "Báo cáo", label: "Báo cáo an ninh trật tự", status: "Hoàn thành", screen: "reports" as Screen },
  { type: "Phân tích", label: "Phân tích dân số T6/2026", status: "Mới", screen: "analytics" as Screen },
  { type: "Người dùng", label: "Trần Văn B — Trưởng Thôn 2", status: "Hoạt động", screen: "user-management" as Screen },
  { type: "Thôn", label: "Thôn 4 - Mỹ Hòa", status: "Chưa nộp BC", screen: "progress" as Screen },
  { type: "Kho dữ liệu", label: "Dữ liệu dân số 2025", status: "Đã duyệt", screen: "data-repository" as Screen },
  { type: "AI", label: "Kết quả phân tích AI tháng 6", status: "Mới", screen: "ai-command-center" as Screen },
];

const statusColors: Record<string, { color: string; bg: string }> = {
  "Đang thực hiện": { color: "#2563EB", bg: "#EFF6FF" },
  "Quá hạn": { color: "#EF4444", bg: "#FEF2F2" },
  "Hoàn thành": { color: "#10B981", bg: "#ECFDF5" },
  "Mới": { color: "#EC4899", bg: "#FDF2F8" },
  "Hoạt động": { color: "#10B981", bg: "#ECFDF5" },
  "Chưa nộp BC": { color: "#F59E0B", bg: "#FFFBEB" },
  "Đã duyệt": { color: "#6B7280", bg: "#F3F4F6" },
};

export function TopNav({ onNavigate, userRole, currentUser, onLogout }: TopNavProps) {
  const [searchValue, setSearchValue] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const fallbackUser = roleInfo[userRole];

  const userName = currentUser?.fullName || fallbackUser.name;
  const userRoleTitle = currentUser?.hamlet?.name
    ? `Tổ trưởng ${currentUser.hamlet.name}`
    : (currentUser?.role?.name || fallbackUser.role);
  const userInitials = currentUser?.fullName
    ? currentUser.fullName.split(' ').pop()?.charAt(0).toUpperCase() || 'U'
    : fallbackUser.initials;

  const filteredSuggestions = searchValue.length > 0
    ? searchSuggestions.filter(
        (s) =>
          s.label.toLowerCase().includes(searchValue.toLowerCase()) ||
          s.type.toLowerCase().includes(searchValue.toLowerCase())
      )
    : searchSuggestions.slice(0, 5);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearch(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);

    const fetchUnreadCount = async () => {
      try {
        const token = localStorage.getItem("access_token");
        const res = await fetch(`${API_BASE_URL}/api/notifications/unread-count`, {
          headers: { "Authorization": `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setUnreadCount(data.unreadCount || 0);
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchUnreadCount();
    // Refresh unread count every 30 seconds
    const interval = setInterval(fetchUnreadCount, 30000);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      clearInterval(interval);
    };
  }, []);

  return (
    <header
      className="fixed top-0 right-0 z-20 flex items-center gap-4 px-6 h-16"
      style={{
        left: "256px",
        background: "rgba(255,255,255,0.92)",
        backdropFilter: "blur(12px)",
        borderBottom: "1px solid #E5E7EB",
        boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
      }}
    >
      {/* Greeting */}
      <div className="flex items-center gap-2 mr-2">
        <Sun size={17} style={{ color: "#F59E0B" }} />
        <div>
          <span style={{ color: "#6B7280", fontSize: "13px" }}>Xin chào, </span>
          <span style={{ color: "#111827", fontSize: "13px", fontWeight: 600 }}>{userName}</span>
        </div>
        <span
          className="px-2 py-0.5 rounded-full"
          style={{ background: fallbackUser.badge.bg, color: fallbackUser.badge.color, fontSize: "12px", fontWeight: 600 }}
        >
          {userRoleTitle}
        </span>
      </div>

      {/* Smart Search */}
      <div className="flex-1 max-w-md relative" ref={searchRef}>
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#9CA3AF", zIndex: 1 }} />
        <input
          type="text"
          placeholder={userRole === "citizen" ? "Tìm kiếm..." : "Tìm kiếm nhiệm vụ, báo cáo, thôn..."}
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          onFocus={() => setShowSearch(true)}
          className="w-full pl-9 pr-9 py-2 rounded-xl text-sm outline-none transition-all"
          style={{
            background: showSearch ? "#fff" : "#F3F4F6",
            border: showSearch ? "1.5px solid #EC4899" : "1.5px solid transparent",
            color: "#374151",
            fontSize: "13px",
          }}
        />
        {searchValue && (
          <button
            onClick={() => { setSearchValue(""); setShowSearch(false); }}
            className="absolute right-3 top-1/2 -translate-y-1/2"
            style={{ background: "none", border: "none", cursor: "pointer", color: "#9CA3AF", padding: 0 }}
          >
            <X size={14} />
          </button>
        )}

        {/* Search Dropdown */}
        {showSearch && userRole !== "citizen" && (
          <div style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            left: 0, right: 0,
            background: "white",
            borderRadius: 16,
            boxShadow: "0 16px 48px rgba(0,0,0,0.14)",
            border: "1px solid #F3F4F6",
            overflow: "hidden",
            zIndex: 50,
            maxHeight: 320,
            overflowY: "auto",
          }}>
            <div style={{ padding: "10px 14px 6px", borderBottom: "1px solid #F9FAFB" }}>
              <span style={{ color: "#9CA3AF", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                {searchValue ? `Kết quả cho "${searchValue}"` : "Tìm kiếm nhanh"}
              </span>
            </div>
            {filteredSuggestions.length === 0 ? (
              <div style={{ padding: "20px", textAlign: "center", color: "#9CA3AF", fontSize: "13px" }}>
                Không tìm thấy kết quả
              </div>
            ) : (
              filteredSuggestions.map((item, i) => {
                const sc = statusColors[item.status] || { color: "#6B7280", bg: "#F3F4F6" };
                return (
                  <button
                    key={i}
                    onClick={() => { onNavigate(item.screen); setShowSearch(false); setSearchValue(""); }}
                    style={{
                      width: "100%", display: "flex", alignItems: "center", gap: 10,
                      padding: "9px 14px", background: "none", border: "none",
                      cursor: "pointer", fontFamily: "inherit", transition: "background 0.1s",
                    }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "#FDF2F8"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
                  >
                    <span style={{
                      fontSize: "10px", fontWeight: 700, color: "#BE185D",
                      background: "#FDF2F8", borderRadius: 6, padding: "2px 7px", flexShrink: 0,
                      textTransform: "uppercase", letterSpacing: "0.04em",
                    }}>
                      {item.type}
                    </span>
                    <span style={{ flex: 1, color: "#111827", fontSize: "13px", textAlign: "left" }}>{item.label}</span>
                    <span style={{
                      fontSize: "11px", fontWeight: 500, color: sc.color,
                      background: sc.bg, borderRadius: 6, padding: "2px 7px", flexShrink: 0,
                    }}>
                      {item.status}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 ml-auto">
        {/* Messages */}
        {userRole !== "citizen" && (
          <button
            className="relative w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: "#F3F4F6", border: "none", cursor: "pointer", transition: "background 0.15s" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "#FCE7F3"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "#F3F4F6"; }}
          >
            <MessageSquare size={17} style={{ color: "#6B7280" }} />
          </button>
        )}

        {/* Notifications */}
        <button
          className="relative w-9 h-9 rounded-xl flex items-center justify-center"
          style={{ background: "#F3F4F6", border: "none", cursor: "pointer", transition: "background 0.15s" }}
          onClick={() => onNavigate("notifications")}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "#FCE7F3"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "#F3F4F6"; }}
        >
          <Bell size={17} style={{ color: "#6B7280" }} />
          {userRole !== "citizen" && unreadCount > 0 && (
            <span
              className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
              style={{ background: "#EC4899" }}
            />
          )}
        </button>

        {/* Avatar + User Menu */}
        <div className="relative" ref={userMenuRef}>
          <button
            className="flex items-center gap-2"
            style={{
              background: "none", border: "none", cursor: "pointer",
              padding: "4px 8px 4px 10px", borderRadius: 12, fontFamily: "inherit",
              borderLeft: "1px solid #E5E7EB", marginLeft: 4, transition: "background 0.15s",
            }}
            onClick={() => setShowUserMenu(!showUserMenu)}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "#FDF2F8"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
          >
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center"
              style={{ background: fallbackUser.avatar, color: "white", fontSize: "12px", fontWeight: 700, flexShrink: 0 }}
            >
              {userInitials}
            </div>
            <div className="hidden md:block" style={{ textAlign: "left" }}>
              <div style={{ color: "#111827", fontSize: "13px", fontWeight: 600, lineHeight: 1.2 }}>{userName}</div>
              <div style={{ color: "#9CA3AF", fontSize: "11px" }}>{userRoleTitle}</div>
            </div>
            <ChevronDown
              size={13}
              style={{
                color: "#9CA3AF",
                transform: showUserMenu ? "rotate(180deg)" : "rotate(0deg)",
                transition: "transform 0.2s",
              }}
            />
          </button>

          {showUserMenu && (
            <div style={{
              position: "absolute",
              top: "calc(100% + 6px)",
              right: 0,
              background: "white",
              borderRadius: 16,
              boxShadow: "0 16px 40px rgba(0,0,0,0.14)",
              border: "1px solid #F3F4F6",
              overflow: "hidden",
              minWidth: 180,
              zIndex: 50,
              animation: "dropDown 0.2s ease",
            }}>
              <div style={{ padding: "12px 16px", borderBottom: "1px solid #F3F4F6" }}>
                <div style={{ color: "#111827", fontSize: "13px", fontWeight: 600 }}>{userName}</div>
                <div style={{ color: "#9CA3AF", fontSize: "12px" }}>{userRoleTitle}</div>
              </div>
              {([
                { label: "Hồ sơ cá nhân", icon: User, screen: "profile" as Screen },
                { label: "Cài đặt", icon: Settings, screen: "administration" as Screen },
              ] as const).map(({ label, icon: Icon, screen }) => (
                <button
                  key={label}
                  onClick={() => { onNavigate(screen); setShowUserMenu(false); }}
                  style={{
                    width: "100%", display: "flex", alignItems: "center", gap: 10,
                    padding: "10px 16px", color: "#374151", fontSize: "13px",
                    background: "none", border: "none", cursor: "pointer", fontFamily: "inherit",
                    transition: "background 0.1s",
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "#FDF2F8"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
                >
                  <Icon size={15} style={{ color: "#9CA3AF" }} />
                  {label}
                </button>
              ))}
              <div style={{ height: 1, background: "#F3F4F6" }} />
              <button
                onClick={() => { onLogout(); setShowUserMenu(false); }}
                style={{
                  width: "100%", display: "flex", alignItems: "center", gap: 10,
                  padding: "10px 16px", color: "#EF4444", fontSize: "13px",
                  background: "none", border: "none", cursor: "pointer", fontFamily: "inherit",
                  transition: "background 0.1s",
                }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "#FEF2F2"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
              >
                <LogOut size={15} />
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes dropDown {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </header>
  );
}
