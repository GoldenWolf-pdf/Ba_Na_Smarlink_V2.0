import { useState } from "react";
import { X, ChevronRight, ChevronLeft, Sparkles, LayoutDashboard, CheckSquare, Upload, Brain, PieChart, FileText, Bell, Bot } from "lucide-react";

interface OnboardingTourProps {
  onFinish: () => void;
}

const steps = [
  {
    icon: LayoutDashboard,
    color: "#EC4899",
    title: "Dashboard Tổng quan",
    desc: "Xem ngay tình trạng báo cáo của tất cả các thôn, chỉ số KPI và cảnh báo AI theo thời gian thực.",
  },
  {
    icon: CheckSquare,
    color: "#8B5CF6",
    title: "Quản lý Nhiệm vụ",
    desc: "Tạo và giao nhiệm vụ cho tổ trưởng các thôn. Theo dõi tiến độ hoàn thành và đặt hạn chót.",
  },
  {
    icon: Upload,
    color: "#10B981",
    title: "Nộp Báo cáo",
    desc: "Tổ trưởng thôn có thể nộp báo cáo bằng file Excel hoặc điền trực tiếp vào biểu mẫu số.",
  },
  {
    icon: Brain,
    color: "#F59E0B",
    title: "AI Kiểm tra Dữ liệu",
    desc: "AI tự động phát hiện lỗi, bất thường và đề xuất chỉnh sửa trước khi báo cáo được phê duyệt.",
  },
  {
    icon: PieChart,
    color: "#EF4444",
    title: "Phân tích Dữ liệu",
    desc: "Tải dữ liệu lên và để AI tự động tạo biểu đồ, thống kê và nhận xét chuyên sâu.",
  },
  {
    icon: FileText,
    color: "#2563EB",
    title: "Tạo Báo cáo",
    desc: "Hệ thống tự động tổng hợp dữ liệu từ tất cả các thôn và tạo báo cáo xã hoàn chỉnh.",
  },
  {
    icon: Bell,
    color: "#EC4899",
    title: "Thông báo",
    desc: "Nhận thông báo khi có báo cáo mới, nhiệm vụ sắp hết hạn hoặc cảnh báo dữ liệu từ AI.",
  },
  {
    icon: Bot,
    color: "#7C3AED",
    title: "AI Trợ lý",
    desc: "Hỏi AI bất kỳ câu hỏi nào về dữ liệu, số liệu hay quy trình. AI sẽ trả lời bằng tiếng Việt.",
  },
];

export function OnboardingTour({ onFinish }: OnboardingTourProps) {
  const [step, setStep] = useState(0);

  const current = steps[step];
  const Icon = current.icon;
  const progress = ((step + 1) / steps.length) * 100;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.55)",
        zIndex: 10000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backdropFilter: "blur(4px)",
        animation: "fadeIn 0.3s ease",
      }}
    >
      <div
        style={{
          background: "white",
          borderRadius: "24px",
          padding: "40px",
          maxWidth: "480px",
          width: "90%",
          boxShadow: "0 32px 64px rgba(0,0,0,0.2)",
          position: "relative",
          animation: "slideUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
        }}
      >
        <button
          onClick={onFinish}
          style={{
            position: "absolute",
            top: 16, right: 16,
            width: 32, height: 32,
            borderRadius: 8,
            background: "#F3F4F6",
            border: "none",
            cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#6B7280",
          }}
        >
          <X size={16} />
        </button>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 24 }}>
          <div style={{
            background: "linear-gradient(135deg, #BE185D, #EC4899)",
            borderRadius: 10, padding: "6px 12px",
            display: "flex", alignItems: "center", gap: 6,
          }}>
            <Sparkles size={14} style={{ color: "white" }} />
            <span style={{ color: "white", fontSize: "12px", fontWeight: 600 }}>Hướng dẫn sử dụng</span>
          </div>
          <span style={{ color: "#9CA3AF", fontSize: "13px" }}>Bước {step + 1} / {steps.length}</span>
        </div>

        {/* Icon */}
        <div style={{
          width: 72, height: 72,
          borderRadius: 20,
          background: `${current.color}18`,
          display: "flex", alignItems: "center", justifyContent: "center",
          marginBottom: 20,
          border: `2px solid ${current.color}30`,
        }}>
          <Icon size={32} style={{ color: current.color }} />
        </div>

        {/* Content */}
        <h2 style={{ color: "#111827", fontSize: "22px", fontWeight: 700, marginBottom: 12 }}>
          {current.title}
        </h2>
        <p style={{ color: "#6B7280", fontSize: "15px", lineHeight: 1.7, marginBottom: 28 }}>
          {current.desc}
        </p>

        {/* Progress bar */}
        <div style={{
          height: 4, background: "#F3F4F6", borderRadius: 4, marginBottom: 24, overflow: "hidden",
        }}>
          <div style={{
            height: "100%",
            width: `${progress}%`,
            background: "linear-gradient(90deg, #BE185D, #EC4899)",
            borderRadius: 4,
            transition: "width 0.3s ease",
          }} />
        </div>

        {/* Step dots */}
        <div style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 24 }}>
          {steps.map((_, i) => (
            <div key={i} style={{
              width: i === step ? 20 : 8,
              height: 8,
              borderRadius: 4,
              background: i === step ? "#EC4899" : "#E5E7EB",
              transition: "all 0.3s ease",
              cursor: "pointer",
            }} onClick={() => setStep(i)} />
          ))}
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={onFinish}
            style={{
              flex: 1, padding: "10px 16px", borderRadius: 12,
              background: "#F3F4F6", border: "none", cursor: "pointer",
              color: "#6B7280", fontSize: "14px", fontWeight: 500, fontFamily: "inherit",
            }}
          >
            Bỏ qua
          </button>
          {step > 0 && (
            <button
              onClick={() => setStep(step - 1)}
              style={{
                padding: "10px 16px", borderRadius: 12,
                background: "#FDF2F8", border: "1px solid #F9A8D4",
                cursor: "pointer", color: "#BE185D", fontSize: "14px",
                fontWeight: 500, fontFamily: "inherit",
                display: "flex", alignItems: "center", gap: 6,
              }}
            >
              <ChevronLeft size={16} /> Trước
            </button>
          )}
          <button
            onClick={() => { if (step < steps.length - 1) setStep(step + 1); else onFinish(); }}
            style={{
              flex: 2, padding: "10px 16px", borderRadius: 12,
              background: "linear-gradient(135deg, #BE185D, #EC4899)",
              border: "none", cursor: "pointer", color: "white",
              fontSize: "14px", fontWeight: 600, fontFamily: "inherit",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              boxShadow: "0 4px 12px rgba(190,24,93,0.3)",
            }}
          >
            {step < steps.length - 1 ? (
              <><span>Tiếp theo</span><ChevronRight size={16} /></>
            ) : (
              <><span>Bắt đầu sử dụng</span><Sparkles size={16} /></>
            )}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes slideUp { from { transform: translateY(40px); opacity: 0 } to { transform: translateY(0); opacity: 1 } }
      `}</style>
    </div>
  );
}
