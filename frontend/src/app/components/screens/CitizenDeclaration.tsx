import { FileText, User, Home, MapPin, Phone, Mail, Users, Calendar, Save, AlertCircle } from "lucide-react";
import { useState } from "react";

export function CitizenDeclaration() {
  const [formData, setFormData] = useState({
    fullName: "",
    idNumber: "",
    phone: "",
    email: "",
    address: "",
    hamlet: "",
    household: "",
    birthDate: "",
    occupation: "",
    notes: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission
    alert("Thông tin đã được gửi thành công!");
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <FileText size={28} style={{ color: "#7C3AED" }} />
          <h1 style={{ color: "#111827", fontWeight: 700, fontSize: "28px" }}>
            Kê khai thông tin cá nhân
          </h1>
        </div>
        <p style={{ color: "#6B7280", fontSize: "14px" }}>
          Vui lòng điền đầy đủ thông tin để cập nhật hồ sơ của bạn tại xã Ba Na
        </p>
      </div>

      {/* Alert Banner */}
      <div
        className="rounded-xl p-4 mb-6 flex items-start gap-3"
        style={{ background: "#F5F3FF", border: "1px solid #E9D5FF" }}
      >
        <AlertCircle size={20} style={{ color: "#7C3AED", flexShrink: 0, marginTop: "2px" }} />
        <div>
          <div style={{ color: "#7C3AED", fontWeight: 600, fontSize: "14px", marginBottom: "4px" }}>
            Thông tin quan trọng
          </div>
          <div style={{ color: "#6B7280", fontSize: "13px", lineHeight: 1.6 }}>
            Thông tin bạn cung cấp sẽ được sử dụng để quản lý hồ sơ người dân tại xã. Vui lòng đảm bảo thông tin chính xác.
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <div
          className="rounded-2xl p-6 mb-6"
          style={{ background: "white", border: "1px solid #E5E7EB" }}
        >
          <h2 style={{ color: "#111827", fontWeight: 600, fontSize: "18px", marginBottom: "20px" }}>
            Thông tin cá nhân
          </h2>

          <div className="grid grid-cols-2 gap-4">
            {/* Full Name */}
            <div>
              <label className="flex items-center gap-2 mb-2" style={{ color: "#374151", fontSize: "14px", fontWeight: 500 }}>
                <User size={16} />
                Họ và tên <span style={{ color: "#EF4444" }}>*</span>
              </label>
              <input
                type="text"
                required
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="Nguyễn Văn A"
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
                style={{ border: "1.5px solid #E5E7EB" }}
              />
            </div>

            {/* ID Number */}
            <div>
              <label className="flex items-center gap-2 mb-2" style={{ color: "#374151", fontSize: "14px", fontWeight: 500 }}>
                <FileText size={16} />
                Số CCCD/CMND <span style={{ color: "#EF4444" }}>*</span>
              </label>
              <input
                type="text"
                required
                value={formData.idNumber}
                onChange={(e) => setFormData({ ...formData, idNumber: e.target.value })}
                placeholder="001234567890"
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
                style={{ border: "1.5px solid #E5E7EB" }}
              />
            </div>

            {/* Phone */}
            <div>
              <label className="flex items-center gap-2 mb-2" style={{ color: "#374151", fontSize: "14px", fontWeight: 500 }}>
                <Phone size={16} />
                Số điện thoại <span style={{ color: "#EF4444" }}>*</span>
              </label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="0901234567"
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
                style={{ border: "1.5px solid #E5E7EB" }}
              />
            </div>

            {/* Email */}
            <div>
              <label className="flex items-center gap-2 mb-2" style={{ color: "#374151", fontSize: "14px", fontWeight: 500 }}>
                <Mail size={16} />
                Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="example@email.com"
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
                style={{ border: "1.5px solid #E5E7EB" }}
              />
            </div>

            {/* Birth Date */}
            <div>
              <label className="flex items-center gap-2 mb-2" style={{ color: "#374151", fontSize: "14px", fontWeight: 500 }}>
                <Calendar size={16} />
                Ngày sinh <span style={{ color: "#EF4444" }}>*</span>
              </label>
              <input
                type="date"
                required
                value={formData.birthDate}
                onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
                style={{ border: "1.5px solid #E5E7EB" }}
              />
            </div>

            {/* Occupation */}
            <div>
              <label className="flex items-center gap-2 mb-2" style={{ color: "#374151", fontSize: "14px", fontWeight: 500 }}>
                <Users size={16} />
                Nghề nghiệp
              </label>
              <input
                type="text"
                value={formData.occupation}
                onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                placeholder="Nông dân"
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
                style={{ border: "1.5px solid #E5E7EB" }}
              />
            </div>

            {/* Address - Full Width */}
            <div className="col-span-2">
              <label className="flex items-center gap-2 mb-2" style={{ color: "#374151", fontSize: "14px", fontWeight: 500 }}>
                <Home size={16} />
                Địa chỉ thường trú <span style={{ color: "#EF4444" }}>*</span>
              </label>
              <input
                type="text"
                required
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Số nhà, đường/phố..."
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
                style={{ border: "1.5px solid #E5E7EB" }}
              />
            </div>

            {/* Hamlet */}
            <div>
              <label className="flex items-center gap-2 mb-2" style={{ color: "#374151", fontSize: "14px", fontWeight: 500 }}>
                <MapPin size={16} />
                Thôn/Tổ dân phố <span style={{ color: "#EF4444" }}>*</span>
              </label>
              <select
                required
                value={formData.hamlet}
                onChange={(e) => setFormData({ ...formData, hamlet: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
                style={{ border: "1.5px solid #E5E7EB" }}
              >
                <option value="">Chọn thôn</option>
                <option value="thon1">Thôn 1</option>
                <option value="thon2">Thôn 2</option>
                <option value="thon3">Thôn 3</option>
                <option value="thon4">Thôn 4</option>
                <option value="thon5">Thôn 5</option>
              </select>
            </div>

            {/* Household */}
            <div>
              <label className="flex items-center gap-2 mb-2" style={{ color: "#374151", fontSize: "14px", fontWeight: 500 }}>
                <Users size={16} />
                Số hộ khẩu <span style={{ color: "#EF4444" }}>*</span>
              </label>
              <input
                type="text"
                required
                value={formData.household}
                onChange={(e) => setFormData({ ...formData, household: e.target.value })}
                placeholder="HK-001234"
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
                style={{ border: "1.5px solid #E5E7EB" }}
              />
            </div>

            {/* Notes - Full Width */}
            <div className="col-span-2">
              <label className="flex items-center gap-2 mb-2" style={{ color: "#374151", fontSize: "14px", fontWeight: 500 }}>
                <FileText size={16} />
                Ghi chú
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Thông tin bổ sung (nếu có)..."
                rows={3}
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none resize-none"
                style={{ border: "1.5px solid #E5E7EB" }}
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            className="px-6 py-2.5 rounded-xl font-medium text-sm transition-all"
            style={{ background: "#F3F4F6", color: "#374151" }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.background = "#E5E7EB")}
            onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.background = "#F3F4F6")}
          >
            Hủy
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl font-semibold text-sm text-white flex items-center gap-2 transition-all"
            style={{ background: "#7C3AED", boxShadow: "0 4px 12px rgba(124, 58, 237, 0.3)" }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)";
              (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 6px 16px rgba(124, 58, 237, 0.4)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
              (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 4px 12px rgba(124, 58, 237, 0.3)";
            }}
          >
            <Save size={18} />
            Lưu thông tin
          </button>
        </div>
      </form>
    </div>
  );
}
