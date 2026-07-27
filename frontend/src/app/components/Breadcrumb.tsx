import { ChevronRight, Home } from "lucide-react";

type Screen =
  | "login" | "dashboard" | "tasks" | "reports" | "progress"
  | "ai-validation" | "analytics" | "data-repository" | "ai-assistant"
  | "notifications" | "administration" | "profile" | "village-dashboard"
  | "ai-command-center" | "ai-chatbot" | "report-details" | "report-generator"
  | "user-management" | "activity-history" | "citizen-declaration"
  | "weather-alerts" | "service-rating" | "staff-rating" | "data-entry";

interface BreadcrumbProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
}

const screenMeta: Record<Screen, { label: string; section?: string }> = {
  login: { label: "Đăng nhập" },
  dashboard: { label: "Dashboard", section: "Tổng quan" },
  tasks: { label: "Quản lý Nhiệm vụ", section: "Tổng quan" },
  reports: { label: "Tạo Báo cáo", section: "Tổng quan" },
  progress: { label: "Theo dõi Tiến độ", section: "Tổng quan" },
  "ai-validation": { label: "Kiểm tra Dữ liệu AI", section: "Dữ liệu & Phân tích" },
  analytics: { label: "Phân tích Dữ liệu", section: "Dữ liệu & Phân tích" },
  "data-repository": { label: "Kho Dữ liệu Chung", section: "Dữ liệu & Phân tích" },
  "ai-assistant": { label: "AI Trợ lý", section: "AI" },
  notifications: { label: "Thông báo" },
  administration: { label: "Quản trị Hệ thống" },
  profile: { label: "Hồ sơ Cá nhân" },
  "village-dashboard": { label: "Dashboard Thôn", section: "Tổng quan" },
  "ai-command-center": { label: "AI Command Center", section: "Dữ liệu & Phân tích" },
  "ai-chatbot": { label: "AI Trợ lý", section: "AI" },
  "report-details": { label: "Chi tiết Báo cáo", section: "Tổng quan" },
  "report-generator": { label: "Tạo Báo cáo", section: "Tổng quan" },
  "user-management": { label: "Quản lý Người dùng" },
  "activity-history": { label: "Lịch sử Hoạt động", section: "Quản lý Người dùng" },
  "citizen-declaration": { label: "Kê khai Thông tin" },
  "data-entry": { label: "Điền Dữ liệu Báo cáo", section: "Tổng quan" },
  "weather-alerts": { label: "Thông báo Thời tiết" },
  "service-rating": { label: "Đánh giá Dịch vụ" },
  "staff-rating": { label: "Đánh giá Cán bộ" },
};

export function Breadcrumb({ currentScreen, onNavigate }: BreadcrumbProps) {
  if (currentScreen === "login" || currentScreen === "dashboard") return null;

  const meta = screenMeta[currentScreen];
  const crumbs: { label: string; screen?: Screen }[] = [
    { label: "Trang chủ", screen: "dashboard" },
  ];

  if (meta.section) {
    crumbs.push({ label: meta.section });
  }
  crumbs.push({ label: meta.label });

  return (
    <div
      className="flex items-center gap-1.5 px-6 py-2.5"
      style={{ borderBottom: "1px solid #F3F4F6" }}
    >
      {crumbs.map((crumb, i) => (
        <div key={i} className="flex items-center gap-1.5">
          {i === 0 && <Home size={13} style={{ color: "#9CA3AF" }} />}
          {i > 0 && <ChevronRight size={12} style={{ color: "#D1D5DB" }} />}
          {crumb.screen && i < crumbs.length - 1 ? (
            <button
              onClick={() => onNavigate(crumb.screen!)}
              style={{
                color: "#9CA3AF",
                fontSize: "13px",
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 0,
                fontFamily: "inherit",
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#EC4899"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "#9CA3AF"; }}
            >
              {crumb.label}
            </button>
          ) : (
            <span
              style={{
                color: i === crumbs.length - 1 ? "#BE185D" : "#9CA3AF",
                fontSize: "13px",
                fontWeight: i === crumbs.length - 1 ? 500 : 400,
              }}
            >
              {crumb.label}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
