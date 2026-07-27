import { useState } from "react";
import {
  LayoutDashboard,
  CheckSquare,
  FileText,
  TrendingUp,
  Brain,
  PieChart,
  Database,
  Bot,
  Bell,
  User,
  ChevronRight,
  ChevronDown,
  Zap,
  CloudRain,
  Star,
  Users,
  Upload,
  FileSpreadsheet,
  LogOut,
  Settings,
  UserCircle,
} from "lucide-react";

type Screen =
  | "login" | "dashboard" | "tasks" | "reports" | "progress"
  | "ai-validation" | "analytics" | "data-repository" | "ai-assistant"
  | "notifications" | "administration" | "profile" | "village-dashboard"
  | "ai-command-center" | "ai-chatbot" | "report-details" | "report-generator"
  | "user-management" | "activity-history" | "citizen-declaration"
  | "weather-alerts" | "service-rating" | "staff-rating" | "data-entry";

type UserRole = "official" | "village-head" | "citizen";

interface NavChild {
  id: Screen;
  label: string;
  icon: React.ComponentType<any>;
  badge?: number;
}

interface NavSection {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  children: NavChild[];
}

const officialSections: NavSection[] = [
  {
    id: "overview",
    label: "Tổng quan",
    icon: LayoutDashboard,
    children: [
      { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { id: "tasks", label: "Quản lý Nhiệm vụ", icon: CheckSquare },
      { id: "progress", label: "Theo dõi Tiến độ", icon: TrendingUp },
      { id: "report-generator", label: "Tạo Báo cáo", icon: FileSpreadsheet },
    ],
  },
  {
    id: "data",
    label: "Dữ liệu & Phân tích",
    icon: PieChart,
    children: [
      { id: "ai-validation", label: "Kiểm tra Dữ liệu AI", icon: Brain },
      { id: "analytics", label: "Phân tích Dữ liệu", icon: PieChart },
      { id: "data-repository", label: "Kho Dữ liệu Chung", icon: Database },
      { id: "ai-command-center", label: "AI Command Center", icon: Zap },
      { id: "ai-chatbot", label: "AI Trợ lý", icon: Bot },
    ],
  },
  {
    id: "notifications-section",
    label: "Thông báo",
    icon: Bell,
    children: [
      { id: "notifications", label: "Thông báo", icon: Bell },
    ],
  },
  {
    id: "users-section",
    label: "Quản lý Người dùng",
    icon: Users,
    children: [
      { id: "user-management", label: "Quản lý Người dùng", icon: Users },
    ],
  },
];

const villageSections: NavSection[] = [
  {
    id: "overview",
    label: "Tổng quan",
    icon: LayoutDashboard,
    children: [
      { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { id: "tasks", label: "Nhiệm vụ", icon: CheckSquare },
      { id: "progress", label: "Tiến độ", icon: TrendingUp },
      { id: "data-repository", label: "Kho Dữ liệu", icon: Database },
      { id: "ai-chatbot", label: "AI Trợ lý", icon: Bot },
    ],
  },
  {
    id: "notifications-section",
    label: "Thông báo",
    icon: Bell,
    children: [
      { id: "notifications", label: "Thông báo", icon: Bell },
    ],
  },
];

const citizenNavItems: NavChild[] = [
  { id: "dashboard", label: "Trang chủ", icon: LayoutDashboard },
  { id: "citizen-declaration", label: "Kê khai thông tin", icon: FileText },
  { id: "weather-alerts", label: "Thông báo thời tiết", icon: CloudRain },
  { id: "service-rating", label: "Đánh giá dịch vụ", icon: Star },
  { id: "staff-rating", label: "Đánh giá cán bộ", icon: User },
  { id: "ai-chatbot", label: "AI Trợ lý", icon: Bot },
];

const roleColors = {
  official: {
    gradient: "linear-gradient(180deg, #831843 0%, #9D174D 30%, #BE185D 65%, #EC4899 100%)",
    label: "Cán bộ quản lý",
    subtitle: "Phường / Xã",
    initials: "NVA",
    fullName: "Nguyễn Văn A",
  },
  "village-head": {
    gradient: "linear-gradient(180deg, #4C1D95 0%, #6D28D9 50%, #8B5CF6 100%)",
    label: "Tổ trưởng",
    subtitle: "Thôn 2",
    initials: "NTB",
    fullName: "Nguyễn Thị B",
  },
  citizen: {
    gradient: "linear-gradient(180deg, #1E3A5F 0%, #1D4ED8 60%, #3B82F6 100%)",
    label: "Người dân",
    subtitle: "Xã Bà Nà",
    initials: "NVC",
    fullName: "Nguyễn Văn C",
  },
};

interface SidebarProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
  userRole: UserRole;
  onLogout: () => void;
}

export function Sidebar({ currentScreen, onNavigate, userRole, onLogout }: SidebarProps) {
  const [openSections, setOpenSections] = useState<Set<string>>(new Set(["overview"]));
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const theme = roleColors[userRole];

  const toggleSection = (sectionId: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) next.delete(sectionId);
      else next.add(sectionId);
      return next;
    });
  };

  const NavButton = ({ item, depth = 0 }: { item: NavChild; depth?: number }) => {
    const Icon = item.icon;
    const isActive = currentScreen === item.id;
    return (
      <button
        onClick={() => onNavigate(item.id)}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: 10,
          borderRadius: 10,
          padding: depth > 0 ? "8px 10px 8px 36px" : "9px 10px",
          background: isActive ? "rgba(255,255,255,0.22)" : "transparent",
          color: isActive ? "#ffffff" : "rgba(255,255,255,0.72)",
          backdropFilter: isActive ? "blur(8px)" : "none",
          boxShadow: isActive ? "0 2px 8px rgba(0,0,0,0.15)" : "none",
          fontWeight: isActive ? 600 : 400,
          border: "none",
          cursor: "pointer",
          fontFamily: "inherit",
          transition: "all 0.15s",
          marginBottom: 2,
          textAlign: "left",
        }}
        onMouseEnter={(e) => {
          if (!isActive) {
            (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.12)";
            (e.currentTarget as HTMLButtonElement).style.color = "#fff";
          }
        }}
        onMouseLeave={(e) => {
          if (!isActive) {
            (e.currentTarget as HTMLButtonElement).style.background = "transparent";
            (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.72)";
          }
        }}
      >
        <Icon size={16} />
        <span style={{ flex: 1, fontSize: "13px" }}>{item.label}</span>
        {item.badge && (
          <span style={{
            background: "#EC4899", color: "white",
            fontSize: "11px", fontWeight: 700,
            borderRadius: 10, padding: "1px 7px",
          }}>
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  const renderSections = () => {
    const sections = userRole === "official" ? officialSections : villageSections;
    return sections.map((section) => {
      const SectionIcon = section.icon;
      const isOpen = openSections.has(section.id);
      const hasActive = section.children.some((c) => c.id === currentScreen);

      return (
        <div key={section.id} style={{ marginBottom: 4 }}>
          <button
            onClick={() => toggleSection(section.id)}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "7px 10px",
              borderRadius: 10,
              background: hasActive && !isOpen ? "rgba(255,255,255,0.08)" : "transparent",
              color: "rgba(255,255,255,0.75)",
              border: "none",
              cursor: "pointer",
              fontFamily: "inherit",
              transition: "background 0.15s",
              marginBottom: 2,
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.08)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background =
                hasActive && !isOpen ? "rgba(255,255,255,0.08)" : "transparent";
            }}
          >
            <SectionIcon size={14} />
            <span style={{
              flex: 1, textAlign: "left",
              fontSize: "11px", fontWeight: 700,
              letterSpacing: "0.06em", textTransform: "uppercase",
            }}>
              {section.label}
            </span>
            <div style={{ transition: "transform 0.2s", transform: isOpen ? "rotate(0deg)" : "rotate(-90deg)" }}>
              <ChevronDown size={13} style={{ color: "rgba(255,255,255,0.5)" }} />
            </div>
          </button>

          <div style={{
            overflow: "hidden",
            maxHeight: isOpen ? `${section.children.length * 40}px` : "0",
            transition: "max-height 0.25s ease",
          }}>
            <div style={{ paddingLeft: 0, marginBottom: 4 }}>
              {section.children.map((child) => (
                <NavButton key={child.id} item={child} depth={1} />
              ))}
            </div>
          </div>
        </div>
      );
    });
  };

  return (
    <aside
      className="fixed left-0 top-0 h-full w-64 flex flex-col z-30"
      style={{
        background: theme.gradient,
        boxShadow: "4px 0 32px rgba(0,0,0,0.2)",
      }}
    >
      {/* Logo */}
      <div style={{ padding: "20px 16px", borderBottom: "1px solid rgba(255,255,255,0.12)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 12,
            background: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Zap size={20} style={{ color: "white" }} />
          </div>
          <div>
            <div style={{ color: "white", fontWeight: 700, fontSize: "14px", lineHeight: 1.2 }}>
              Ba Na SmartLink
            </div>
            <div style={{ color: "rgba(255,255,255,0.6)", fontSize: "11px", marginTop: 2 }}>
              AI Digital Workspace
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, overflowY: "auto", padding: "12px 10px", scrollbarWidth: "none" }}>
        {userRole === "citizen" ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {citizenNavItems.map((item) => (
              <NavButton key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div>
            {renderSections()}
          </div>
        )}
      </nav>

      {/* User Profile */}
      <div style={{ position: "relative", padding: 12, borderTop: "1px solid rgba(255,255,255,0.12)" }}>
        <button
          onClick={() => setShowProfileMenu(!showProfileMenu)}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 12px",
            borderRadius: 12,
            background: "rgba(255,255,255,0.12)",
            border: "none",
            cursor: "pointer",
            fontFamily: "inherit",
            transition: "background 0.15s",
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.2)"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.12)"; }}
        >
          <div style={{
            width: 34, height: 34, borderRadius: "50%",
            background: "rgba(255,255,255,0.25)",
            border: "2px solid rgba(255,255,255,0.4)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "white", fontSize: "11px", fontWeight: 700, flexShrink: 0,
          }}>
            {theme.initials}
          </div>
          <div style={{ flex: 1, textAlign: "left", overflow: "hidden" }}>
            <div style={{ color: "white", fontSize: "12px", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {theme.fullName}
            </div>
            <div style={{ color: "rgba(255,255,255,0.55)", fontSize: "11px" }}>{theme.label}</div>
          </div>
          <ChevronRight
            size={14}
            style={{
              color: "rgba(255,255,255,0.55)",
              transform: showProfileMenu ? "rotate(-90deg)" : "rotate(90deg)",
              transition: "transform 0.2s",
              flexShrink: 0,
            }}
          />
        </button>

        {showProfileMenu && (
          <div style={{
            position: "absolute",
            bottom: "calc(100% + 4px)",
            left: 12, right: 12,
            background: "white",
            borderRadius: 16,
            boxShadow: "0 16px 40px rgba(0,0,0,0.2)",
            overflow: "hidden",
            border: "1px solid #F3F4F6",
            zIndex: 100,
            animation: "dropUp 0.2s ease",
          }}>
            {([
              { label: "Hồ sơ Cá nhân", icon: UserCircle, screen: "profile" as Screen },
              { label: "Cài đặt", icon: Settings, screen: "administration" as Screen },
            ] as const).map(({ label, icon: Icon, screen }) => (
              <button
                key={label}
                onClick={() => { onNavigate(screen); setShowProfileMenu(false); }}
                style={{
                  width: "100%", display: "flex", alignItems: "center", gap: 10,
                  padding: "12px 16px", color: "#374151", fontSize: "13px",
                  background: "none", border: "none", cursor: "pointer", fontFamily: "inherit",
                  transition: "background 0.15s",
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
              onClick={() => { onLogout(); setShowProfileMenu(false); }}
              style={{
                width: "100%", display: "flex", alignItems: "center", gap: 10,
                padding: "12px 16px", color: "#EF4444", fontSize: "13px",
                background: "none", border: "none", cursor: "pointer", fontFamily: "inherit",
                transition: "background 0.15s",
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

      <style>{`
        @keyframes dropUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        nav::-webkit-scrollbar { display: none; }
      `}</style>
    </aside>
  );
}
