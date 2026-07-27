import { useState } from "react";
import { Plus, Search, Edit2, UserX, Shield, User, CheckCircle, XCircle, Activity, ChevronLeft } from "lucide-react";
import { ActivityHistory } from "./ActivityHistory";

type Screen = "user-management" | "activity-history" | string;

interface UserManagementProps {
  onNavigate?: (screen: any) => void;
}

const users = [
  { id: 1, name: "Nguyễn Văn A", role: "Cán bộ Xã", commune: "Xã Ba Na", village: "—", email: "nva@bana.gov.vn", status: "active", permissions: ["Quản lý", "Phê duyệt"] },
  { id: 2, name: "Trần Văn B", role: "Trưởng Thôn", commune: "Xã Ba Na", village: "Thôn 2 - Hòa Phú", email: "tvb@bana.gov.vn", status: "active", permissions: ["Nộp báo cáo"] },
  { id: 3, name: "Lê Thị C", role: "Trưởng Thôn", commune: "Xã Ba Na", village: "Thôn 5 - Phú An", email: "ltc@bana.gov.vn", status: "active", permissions: ["Nộp báo cáo"] },
  { id: 4, name: "Phạm Văn D", role: "Trưởng Thôn", commune: "Xã Ba Na", village: "Thôn 4 - Mỹ Hòa", email: "pvd@bana.gov.vn", status: "inactive", permissions: ["Nộp báo cáo"] },
  { id: 5, name: "Hoàng Thị E", role: "Cán bộ Xã", commune: "Xã Ba Na", village: "—", email: "hte@bana.gov.vn", status: "active", permissions: ["Xem báo cáo"] },
  { id: 6, name: "Vũ Văn F", role: "Admin", commune: "Xã Ba Na", village: "—", email: "vvf@bana.gov.vn", status: "active", permissions: ["Toàn quyền"] },
];

const roleColors: Record<string, { color: string; bg: string }> = {
  "Admin": { color: "#BE185D", bg: "#FDF2F8" },
  "Cán bộ Xã": { color: "#7C3AED", bg: "#F5F3FF" },
  "Trưởng Thôn": { color: "#10B981", bg: "#ECFDF5" },
};

export function UserManagement({ onNavigate }: UserManagementProps) {
  const [search, setSearch] = useState("");
  const [showActivityHistory, setShowActivityHistory] = useState(false);

  if (showActivityHistory) {
    return (
      <div>
        <div className="px-6 pt-4">
          <button
            onClick={() => setShowActivityHistory(false)}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "8px 14px", borderRadius: 10,
              background: "#FDF2F8", border: "1px solid #F9A8D4",
              cursor: "pointer", fontFamily: "inherit",
              color: "#BE185D", fontSize: "13px", fontWeight: 500,
              marginBottom: 8,
            }}
          >
            <ChevronLeft size={15} />
            Quay lại Quản lý Người dùng
          </button>
        </div>
        <ActivityHistory />
      </div>
    );
  }

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl" style={{ color: "#111827", fontWeight: 700 }}>
            Quản lý Người dùng
          </h1>
          <p style={{ color: "#6B7280", fontSize: "14px" }}>
            {users.length} người dùng trong hệ thống
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={() => setShowActivityHistory(true)}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "10px 16px", borderRadius: 12,
              background: "#FDF2F8", border: "1px solid #F9A8D4",
              cursor: "pointer", fontFamily: "inherit",
              color: "#BE185D", fontSize: "13px", fontWeight: 600,
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "#FCE7F3"; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "#FDF2F8"; }}
          >
            <Activity size={15} />
            Lịch sử Hoạt động
          </button>
          <button
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "10px 16px", borderRadius: 12,
              background: "linear-gradient(135deg, #BE185D, #EC4899)",
              border: "none", cursor: "pointer", fontFamily: "inherit",
              color: "white", fontSize: "13px", fontWeight: 600,
              boxShadow: "0 4px 12px rgba(190,24,93,0.3)",
            }}
          >
            <Plus size={15} />
            Tạo Người dùng
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Tổng người dùng", value: users.length, color: "#EC4899", bg: "#FDF2F8" },
          { label: "Đang hoạt động", value: users.filter((u) => u.status === "active").length, color: "#10B981", bg: "#ECFDF5" },
          { label: "Cán bộ Xã", value: users.filter((u) => u.role === "Cán bộ Xã").length, color: "#8B5CF6", bg: "#F5F3FF" },
          { label: "Trưởng Thôn", value: users.filter((u) => u.role === "Trưởng Thôn").length, color: "#F59E0B", bg: "#FFFBEB" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl p-4" style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}>
            <div style={{ color: s.color, fontWeight: 800, fontSize: "28px", marginBottom: 4 }}>{s.value}</div>
            <div style={{ color: "#6B7280", fontSize: "13px" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Search + Filter */}
      <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#9CA3AF" }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm người dùng..."
            className="w-full pl-9 pr-4 py-2 rounded-xl text-sm outline-none"
            style={{ background: "#F3F4F6", border: "1.5px solid transparent", color: "#374151" }}
            onFocus={(e) => { (e.target as HTMLInputElement).style.border = "1.5px solid #EC4899"; (e.target as HTMLInputElement).style.background = "#fff"; }}
            onBlur={(e) => { (e.target as HTMLInputElement).style.border = "1.5px solid transparent"; (e.target as HTMLInputElement).style.background = "#F3F4F6"; }}
          />
        </div>
        <select className="px-3 py-2 rounded-xl text-sm outline-none" style={{ border: "1.5px solid #E5E7EB", color: "#374151", background: "white" }}>
          <option>Tất cả vai trò</option>
          <option>Admin</option>
          <option>Cán bộ Xã</option>
          <option>Trưởng Thôn</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl overflow-hidden" style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}>
        <table className="w-full">
          <thead>
            <tr style={{ background: "#F9FAFB", borderBottom: "1px solid #E5E7EB" }}>
              {["Họ tên", "Vai trò", "Xã/Thôn", "Email", "Trạng thái", "Quyền hạn", "Thao tác"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: "#6B7280" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((user, i) => {
              const roleStyle = roleColors[user.role] || { color: "#374151", bg: "#F3F4F6" };
              return (
                <tr
                  key={user.id}
                  style={{ borderBottom: i < filtered.length - 1 ? "1px solid #F3F4F6" : "none" }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLTableRowElement).style.background = "#FAFAFA")}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLTableRowElement).style.background = "transparent")}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                        style={{ background: roleStyle.bg, color: roleStyle.color }}
                      >
                        {user.name.split(" ").pop()?.charAt(0)}
                      </div>
                      <span className="font-medium text-sm" style={{ color: "#111827" }}>{user.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 rounded-lg text-xs font-medium" style={{ background: roleStyle.bg, color: roleStyle.color }}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm" style={{ color: "#6B7280" }}>
                    {user.village !== "—" ? user.village : user.commune}
                  </td>
                  <td className="px-4 py-3 text-sm" style={{ color: "#6B7280" }}>{user.email}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      {user.status === "active"
                        ? <CheckCircle size={14} style={{ color: "#10B981" }} />
                        : <XCircle size={14} style={{ color: "#9CA3AF" }} />
                      }
                      <span className="text-sm" style={{ color: user.status === "active" ? "#10B981" : "#9CA3AF" }}>
                        {user.status === "active" ? "Hoạt động" : "Vô hiệu"}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {user.permissions.map((p) => (
                        <span key={p} className="px-2 py-0.5 rounded-lg text-xs" style={{ background: "#F3F4F6", color: "#374151" }}>
                          {p}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "#FDF2F8" }}>
                        <Edit2 size={13} style={{ color: "#BE185D" }} />
                      </button>
                      <button className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "#F5F3FF" }}>
                        <Shield size={13} style={{ color: "#7C3AED" }} />
                      </button>
                      <button className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "#FEF2F2" }}>
                        <UserX size={13} style={{ color: "#EF4444" }} />
                      </button>
                    </div>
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
