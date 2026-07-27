import { LogIn, Plus, FileText, Brain, CheckCircle, Download, Filter } from "lucide-react";

const activities = [
  { id: 1, type: "login", user: "Nguyễn Văn A", action: "Đăng nhập hệ thống", ip: "192.168.1.10", time: "09:00 - 03/07/2026", status: "success", role: "Cán bộ Xã" },
  { id: 2, type: "create", user: "Nguyễn Văn A", action: "Tạo nhiệm vụ: Rà soát người cao tuổi", ip: "192.168.1.10", time: "09:15 - 03/07/2026", status: "success", role: "Cán bộ Xã" },
  { id: 3, type: "submit", user: "Trần Văn B", action: "Nộp báo cáo dân số tháng 6 - Thôn 2", ip: "192.168.1.25", time: "09:30 - 03/07/2026", status: "success", role: "Trưởng Thôn" },
  { id: 4, type: "ai", user: "AI System", action: "Kiểm tra tự động báo cáo Thôn 2 — Điểm: 95/100", ip: "System", time: "09:31 - 03/07/2026", status: "success", role: "System" },
  { id: 5, type: "approve", user: "Nguyễn Văn A", action: "Phê duyệt báo cáo dân số Thôn 7", ip: "192.168.1.10", time: "08:45 - 03/07/2026", status: "success", role: "Cán bộ Xã" },
  { id: 6, type: "export", user: "Nguyễn Văn A", action: "Xuất báo cáo tổng hợp tháng 6/2026 (PDF)", ip: "192.168.1.10", time: "08:30 - 03/07/2026", status: "success", role: "Cán bộ Xã" },
  { id: 7, type: "login", user: "Lê Thị C", action: "Đăng nhập hệ thống", ip: "10.0.0.45", time: "08:00 - 03/07/2026", status: "success", role: "Trưởng Thôn" },
  { id: 8, type: "submit", user: "Lê Thị C", action: "Nộp báo cáo dân số tháng 6 - Thôn 5", ip: "10.0.0.45", time: "08:10 - 03/07/2026", status: "success", role: "Trưởng Thôn" },
  { id: 9, type: "ai", user: "AI System", action: "Phát hiện bất thường: Thôn 8 — Dân số tăng 62%", ip: "System", time: "09:32 - 03/07/2026", status: "warning", role: "System" },
  { id: 10, type: "login", user: "Phạm Văn D", action: "Đăng nhập thất bại — Sai mật khẩu", ip: "10.0.0.72", time: "07:55 - 03/07/2026", status: "error", role: "Trưởng Thôn" },
];

const typeConfig = {
  login: { icon: LogIn, color: "#BE185D", bg: "#FDF2F8" },
  create: { icon: Plus, color: "#8B5CF6", bg: "#F5F3FF" },
  submit: { icon: FileText, color: "#10B981", bg: "#ECFDF5" },
  ai: { icon: Brain, color: "#F59E0B", bg: "#FFFBEB" },
  approve: { icon: CheckCircle, color: "#10B981", bg: "#ECFDF5" },
  export: { icon: Download, color: "#0891B2", bg: "#E0F2FE" },
};

const statusStyles = {
  success: { color: "#10B981", bg: "#ECFDF5", label: "Thành công" },
  warning: { color: "#F59E0B", bg: "#FFFBEB", label: "Cảnh báo" },
  error: { color: "#EF4444", bg: "#FEF2F2", label: "Thất bại" },
};

export function ActivityHistory() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl" style={{ color: "#111827", fontWeight: 700 }}>
            Lịch sử Hoạt động
          </h1>
          <p style={{ color: "#6B7280", fontSize: "14px" }}>
            Nhật ký toàn bộ hành động người dùng trong hệ thống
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
          <button
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium"
            style={{ background: "#FDF2F8", color: "#BE185D" }}
          >
            <Download size={14} />
            Xuất Log
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div
        className="bg-white rounded-2xl p-4 flex items-center gap-3"
        style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
      >
        {["Tất cả", "Đăng nhập", "Tạo nhiệm vụ", "Nộp báo cáo", "AI Phân tích", "Phê duyệt", "Xuất file"].map((tab, i) => (
          <button
            key={tab}
            className="px-3 py-1.5 rounded-xl text-sm font-medium transition-all"
            style={{
              background: i === 0 ? "#BE185D" : "#F3F4F6",
              color: i === 0 ? "white" : "#6B7280",
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Activity Table */}
      <div
        className="bg-white rounded-2xl overflow-hidden"
        style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
      >
        <table className="w-full">
          <thead>
            <tr style={{ background: "#F9FAFB", borderBottom: "1px solid #E5E7EB" }}>
              {["Hành động", "Người dùng", "Vai trò", "Thời gian", "Địa chỉ IP", "Trạng thái"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: "#6B7280" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {activities.map((act, i) => {
              const config = typeConfig[act.type as keyof typeof typeConfig];
              const Icon = config.icon;
              const status = statusStyles[act.status as keyof typeof statusStyles];
              return (
                <tr
                  key={act.id}
                  style={{ borderBottom: i < activities.length - 1 ? "1px solid #F3F4F6" : "none" }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLTableRowElement).style.background = "#FAFAFA")}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLTableRowElement).style.background = "transparent")}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: config.bg }}>
                        <Icon size={15} style={{ color: config.color }} />
                      </div>
                      <span className="text-sm" style={{ color: "#374151" }}>{act.action}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm font-medium" style={{ color: "#111827" }}>
                    {act.user}
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-lg text-xs" style={{ background: "#F3F4F6", color: "#374151" }}>
                      {act.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm" style={{ color: "#6B7280" }}>
                    {act.time}
                  </td>
                  <td className="px-4 py-3 text-sm font-mono" style={{ color: "#9CA3AF" }}>
                    {act.ip}
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium" style={{ background: status.bg, color: status.color }}>
                      {status.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
