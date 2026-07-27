import { useState } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Building2,
  Briefcase,
  Calendar,
  Shield,
  Edit2,
  Save,
  Camera,
} from "lucide-react";

export function AccountProfile() {
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    fullName: "Nguyễn Văn An",
    age: "38",
    organization: "UBND Xã Bà Nà",
    position: "Cán bộ Quản lý",
    email: "nva@bana.gov.vn",
    phone: "0905 123 456",
    address: "Xã Bà Nà, Huyện Hòa Vang, TP. Đà Nẵng",
  });

  const handleChange = (key: keyof typeof form, val: string) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const fields = [
    { key: "fullName" as const, label: "Họ và tên", icon: User },
    { key: "age" as const, label: "Tuổi", icon: Calendar },
    { key: "organization" as const, label: "Cơ quan / Đơn vị", icon: Building2 },
    { key: "position" as const, label: "Chức vụ", icon: Briefcase },
    { key: "email" as const, label: "Email", icon: Mail },
    { key: "phone" as const, label: "Số điện thoại", icon: Phone },
    { key: "address" as const, label: "Địa chỉ", icon: MapPin },
  ];

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl" style={{ color: "#111827", fontWeight: 700 }}>Hồ sơ Tài khoản</h1>
        <p style={{ color: "#6B7280", fontSize: "14px" }}>Thông tin cá nhân và tài khoản của bạn</p>
      </div>

      {/* Avatar Card */}
      <div
        className="bg-white rounded-2xl p-6 flex items-center gap-6"
        style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
      >
        <div style={{ position: "relative" }}>
          <div
            style={{
              width: 80, height: 80, borderRadius: "50%",
              background: "linear-gradient(135deg, #BE185D, #EC4899)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 28, color: "white", fontWeight: 700,
            }}
          >
            {form.fullName.split(" ").pop()?.charAt(0)}
          </div>
          <button
            style={{
              position: "absolute", bottom: 0, right: 0,
              width: 26, height: 26, borderRadius: "50%",
              background: "white", border: "2px solid #E5E7EB",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <Camera size={12} style={{ color: "#6B7280" }} />
          </button>
        </div>
        <div>
          <h2 style={{ color: "#111827", fontWeight: 700, fontSize: "20px" }}>{form.fullName}</h2>
          <p style={{ color: "#6B7280", fontSize: "14px" }}>{form.position} — {form.organization}</p>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg" style={{ background: "#ECFDF5" }}>
              <Shield size={12} style={{ color: "#10B981" }} />
              <span style={{ color: "#059669", fontSize: "11px", fontWeight: 500 }}>Tài khoản hoạt động</span>
            </div>
            <span style={{ color: "#9CA3AF", fontSize: "12px" }}>Tham gia: 01/01/2024</span>
          </div>
        </div>
      </div>

      {/* Info Fields */}
      <div
        className="bg-white rounded-2xl p-6"
        style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
      >
        <h3 className="font-semibold mb-5" style={{ color: "#111827" }}>Thông tin cá nhân</h3>
        <div className="space-y-4">
          {fields.map(({ key, label, icon: Icon }) => (
            <div key={key} className="flex items-center gap-4">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: "#FDF2F8" }}
              >
                <Icon size={15} style={{ color: "#BE185D" }} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ color: "#9CA3AF", fontSize: "11px", marginBottom: 3 }}>{label}</div>
                {isEditing ? (
                  <input
                    value={form[key]}
                    onChange={(e) => handleChange(key, e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-sm outline-none"
                    style={{ border: "1.5px solid #E5E7EB", color: "#374151" }}
                    onFocus={(e) => ((e.target as HTMLInputElement).style.border = "1.5px solid #BE185D")}
                    onBlur={(e) => ((e.target as HTMLInputElement).style.border = "1.5px solid #E5E7EB")}
                  />
                ) : (
                  <div style={{ color: "#111827", fontSize: "14px", fontWeight: 500 }}>{form[key] || "—"}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Account Info */}
      <div
        className="bg-white rounded-2xl p-5"
        style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
      >
        <h3 className="font-semibold mb-4" style={{ color: "#111827" }}>Thông tin tài khoản</h3>
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: "Ngày tạo tài khoản", value: "01/01/2024" },
            { label: "Lần đăng nhập cuối", value: "22/07/2026 09:30" },
            { label: "Trạng thái", value: "Đang hoạt động" },
            { label: "Vai trò hệ thống", value: "Cán bộ Quản lý" },
          ].map(({ label, value }) => (
            <div key={label} className="p-4 rounded-xl" style={{ background: "#F9FAFB" }}>
              <div style={{ color: "#9CA3AF", fontSize: "12px" }}>{label}</div>
              <div style={{ color: "#111827", fontSize: "14px", fontWeight: 600, marginTop: 2 }}>{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        {isEditing ? (
          <>
            <button
              onClick={() => setIsEditing(false)}
              className="px-5 py-2.5 rounded-xl text-sm font-medium"
              style={{ background: "#F3F4F6", color: "#374151", border: "none", cursor: "pointer", fontFamily: "inherit" }}
            >
              Hủy
            </button>
            <button
              onClick={() => setIsEditing(false)}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white"
              style={{ background: "linear-gradient(135deg, #BE185D, #EC4899)", border: "none", cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 12px rgba(190,24,93,0.3)" }}
            >
              <Save size={15} />
              Cập nhật thông tin
            </button>
          </>
        ) : (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium"
            style={{ background: "#F3F4F6", color: "#374151", border: "none", cursor: "pointer", fontFamily: "inherit" }}
          >
            <Edit2 size={15} />
            Chỉnh sửa hồ sơ
          </button>
        )}
      </div>
    </div>
  );
}
