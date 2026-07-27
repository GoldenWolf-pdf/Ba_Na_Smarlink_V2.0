import { FileSpreadsheet, Brain, Bell, BarChart3, Database, ScrollText, Shield, Settings, ChevronRight, Server, Activity, KeyRound } from "lucide-react";

type Screen =
  | "login" | "dashboard" | "tasks" | "reports" | "progress"
  | "ai-validation" | "analytics" | "data-repository" | "ai-assistant"
  | "notifications" | "administration" | "profile" | "village-dashboard"
  | "ai-command-center" | "ai-chatbot" | "report-details" | "report-generator"
  | "user-management" | "activity-history";

interface AdministrationProps {
  onNavigate: (screen: Screen) => void;
}

const configCards = [
  { icon: FileSpreadsheet, title: "Mẫu Excel", desc: "Quản lý mẫu báo cáo và tài liệu hướng dẫn", color: "#10B981", bg: "#ECFDF5", count: "12 mẫu" },
  { icon: Brain, title: "Quản lý AI Prompt", desc: "Cấu hình hướng dẫn và câu hỏi gợi ý cho AI", color: "#BE185D", bg: "#FDF2F8", count: "8 prompt" },
  { icon: Bell, title: "Quy tắc Thông báo", desc: "Thiết lập lịch và điều kiện gửi thông báo", color: "#F59E0B", bg: "#FFFBEB", count: "5 quy tắc" },
  { icon: BarChart3, title: "Danh mục Báo cáo", desc: "Quản lý loại và danh mục báo cáo", color: "#8B5CF6", bg: "#F5F3FF", count: "9 danh mục" },
  { icon: Database, title: "Sao lưu Cơ sở dữ liệu", desc: "Lịch sao lưu và khôi phục dữ liệu", color: "#EF4444", bg: "#FEF2F2", count: "Hàng ngày" },
  { icon: ScrollText, title: "Nhật ký Hệ thống", desc: "Xem log lỗi và hoạt động hệ thống", color: "#374151", bg: "#F3F4F6", count: "1,234 log" },
  { icon: Shield, title: "Nhật ký Kiểm toán", desc: "Lịch sử hành động người dùng và thay đổi dữ liệu", color: "#7C3AED", bg: "#F5F3FF", count: "5,678 log" },
  { icon: Settings, title: "Cài đặt API", desc: "Quản lý khóa API và kết nối bên thứ ba", color: "#0891B2", bg: "#E0F2FE", count: "3 kết nối" },
  { icon: KeyRound, title: "Đổi Mật khẩu", desc: "Thay đổi mật khẩu tài khoản và cài đặt bảo mật đăng nhập", color: "#7C3AED", bg: "#F5F3FF", count: "Bảo mật" },
];

const systemStatus = [
  { label: "API Server", status: "online", uptime: "99.9%" },
  { label: "AI Engine", status: "online", uptime: "99.7%" },
  { label: "Database", status: "online", uptime: "100%" },
  { label: "Email Service", status: "warning", uptime: "98.2%" },
];

export function Administration({ onNavigate }: AdministrationProps) {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl" style={{ color: "#111827", fontWeight: 700 }}>
          Quản trị Hệ thống
        </h1>
        <p style={{ color: "#6B7280", fontSize: "14px" }}>
          Cấu hình và quản lý toàn bộ hệ thống Ba Na SmartLink
        </p>
      </div>

      {/* System Status */}
      <div
        className="bg-white rounded-2xl p-5"
        style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
      >
        <div className="flex items-center gap-2 mb-4">
          <Server size={18} style={{ color: "#BE185D" }} />
          <h3 className="font-semibold" style={{ color: "#111827" }}>
            Trạng thái Hệ thống
          </h3>
          <span className="ml-auto text-xs" style={{ color: "#9CA3AF" }}>
            Cập nhật: 09:30 - 03/07/2026
          </span>
        </div>
        <div className="grid grid-cols-4 gap-4">
          {systemStatus.map((s) => (
            <div
              key={s.label}
              className="flex items-center gap-3 p-3 rounded-xl"
              style={{ background: s.status === "online" ? "#ECFDF5" : "#FFFBEB", border: `1px solid ${s.status === "online" ? "#6EE7B7" : "#FDE68A"}` }}
            >
              <div className="flex flex-col items-center">
                <Activity size={16} style={{ color: s.status === "online" ? "#10B981" : "#F59E0B" }} />
              </div>
              <div>
                <div className="font-semibold text-sm" style={{ color: "#111827" }}>{s.label}</div>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: s.status === "online" ? "#10B981" : "#F59E0B" }} />
                  <span style={{ color: "#6B7280", fontSize: "12px" }}>{s.status === "online" ? "Hoạt động" : "Cảnh báo"}</span>
                </div>
                <div style={{ color: "#9CA3AF", fontSize: "11px" }}>Uptime: {s.uptime}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Config Cards Grid */}
      <div className="grid grid-cols-4 gap-4">
        {configCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white rounded-2xl p-5 cursor-pointer transition-all duration-200"
              style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 20px rgba(190,24,93,0.1)";
                (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.boxShadow = "0 1px 8px rgba(0,0,0,0.06)";
                (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
              }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: card.bg }}>
                  <Icon size={20} style={{ color: card.color }} />
                </div>
                <ChevronRight size={14} style={{ color: "#9CA3AF" }} />
              </div>
              <div className="font-semibold text-sm mb-1" style={{ color: "#111827" }}>
                {card.title}
              </div>
              <div style={{ color: "#9CA3AF", fontSize: "12px", lineHeight: 1.5, marginBottom: "8px" }}>
                {card.desc}
              </div>
              <div
                className="inline-flex px-2 py-0.5 rounded-lg text-xs font-medium"
                style={{ background: card.bg, color: card.color }}
              >
                {card.count}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <div
          className="bg-white rounded-2xl p-5"
          style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
        >
          <h3 className="font-semibold mb-4" style={{ color: "#111827" }}>
            Thao tác Nhanh
          </h3>
          <div className="space-y-2">
            {[
              { label: "Sao lưu dữ liệu ngay", color: "#EF4444", bg: "#FEF2F2" },
              { label: "Tải xuống nhật ký hệ thống", color: "#374151", bg: "#F3F4F6" },
              { label: "Kiểm tra kết nối API", color: "#0891B2", bg: "#E0F2FE" },
              { label: "Quản lý người dùng", color: "#BE185D", bg: "#FDF2F8", action: () => onNavigate("user-management") },
            ].map((a) => (
              <button
                key={a.label}
                onClick={a.action}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all text-left"
                style={{ background: a.bg }}
                onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.opacity = "0.85")}
                onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.opacity = "1")}
              >
                <span className="text-sm font-medium" style={{ color: a.color }}>{a.label}</span>
                <ChevronRight size={14} style={{ color: a.color }} />
              </button>
            ))}
          </div>
        </div>

        <div
          className="bg-white rounded-2xl p-5"
          style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
        >
          <h3 className="font-semibold mb-4" style={{ color: "#111827" }}>
            Thông tin Hệ thống
          </h3>
          <div className="space-y-3">
            {[
              { label: "Phiên bản", value: "v2.4.1" },
              { label: "Môi trường", value: "Production" },
              { label: "Cơ sở dữ liệu", value: "PostgreSQL 15.2" },
              { label: "Lần sao lưu cuối", value: "02/07/2026 02:00" },
              { label: "Tổng dung lượng", value: "4.2 GB / 50 GB" },
              { label: "Số người dùng online", value: "3 người" },
            ].map((info) => (
              <div key={info.label} className="flex items-center justify-between">
                <span style={{ color: "#6B7280", fontSize: "13px" }}>{info.label}</span>
                <span className="font-medium text-sm" style={{ color: "#374151" }}>{info.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
