import { useState } from "react";
import { AlertTriangle, Clock, Zap, Bot, Plus, Bell, FileText, Download, Send, MapPin, Brain, Maximize2, X } from "lucide-react";

type Screen =
  | "login" | "dashboard" | "tasks" | "reports" | "progress"
  | "ai-validation" | "analytics" | "data-repository" | "ai-assistant"
  | "notifications" | "administration" | "profile" | "village-dashboard"
  | "ai-command-center" | "ai-chatbot" | "report-details" | "report-generator"
  | "user-management" | "activity-history";

interface AICommandCenterProps {
  onNavigate: (screen: Screen) => void;
}

const villages = [
  { name: "Thôn 1", status: "yellow", x: 25, y: 30 },
  { name: "Thôn 2", status: "green", x: 55, y: 20 },
  { name: "Thôn 3", status: "green", x: 75, y: 35 },
  { name: "Thôn 4", status: "red", x: 40, y: 55 },
  { name: "Thôn 5", status: "green", x: 65, y: 60 },
  { name: "Thôn 6", status: "green", x: 20, y: 65 },
  { name: "Thôn 7", status: "green", x: 80, y: 70 },
  { name: "Thôn 8", status: "yellow", x: 50, y: 75 },
  { name: "Thôn 9", status: "yellow", x: 30, y: 85 },
  { name: "Thôn 10", status: "red", x: 70, y: 85 },
];

const chatMessages = [
  { role: "user", text: "Thôn nào chưa nộp báo cáo?" },
  { role: "ai", text: "Hiện tại có 2 thôn chưa nộp báo cáo:\n• Thôn 4 - Mỹ Hòa (Hạn chót: 05/07/2026 — ĐÃ QUÁ HẠN)\n• Thôn 10 - An Bình (Hạn chót: 15/07/2026)\n\nTôi khuyến nghị gửi nhắc nhở ngay cho Thôn 4." },
  { role: "user", text: "So sánh dân số tháng 5 và tháng 6 năm 2026" },
  { role: "ai", text: "Dân số so sánh T5 vs T6/2026:\n• Tổng dân số: 12,560 → 12,590 (+30 người, +0.24%)\n• Hộ nghèo: 841 → 828 (-13 hộ, giảm 1.5%)\n• Trẻ em: 1,202 → 1,198 (-4 trẻ)\n\n✅ Xu hướng dân số tăng nhẹ, hộ nghèo giảm — tốt!" },
];

const insights = [
  { type: "error", title: "Báo cáo bất thường", desc: "Thôn 8: Dân số tăng 62% so tháng trước", action: "Xem chi tiết" },
  { type: "warning", title: "Sắp quá hạn", desc: "Thôn 1 & Thôn 9 còn 3 ngày để nộp", action: "Gửi nhắc nhở" },
  { type: "error", title: "Đã quá hạn", desc: "Thôn 4 quá hạn 2 ngày chưa nộp", action: "Liên hệ ngay" },
  { type: "info", title: "Khuyến nghị", desc: "3 thôn có thể hoàn thành sớm 5 ngày", action: "Xem lịch" },
];

const statusColor = { green: "#10B981", yellow: "#F59E0B", red: "#EF4444" };

export function AICommandCenter({ onNavigate }: AICommandCenterProps) {
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState(chatMessages);
  const [expandedPanel, setExpandedPanel] = useState<string | null>(null);

  const sendMessage = () => {
    if (!chatInput.trim()) return;
    setMessages((prev) => [
      ...prev,
      { role: "user", text: chatInput },
      { role: "ai", text: "Đang xử lý yêu cầu của bạn..." },
    ]);
    setChatInput("");
  };

  const PanelHeader = ({ icon: Icon, title, panelId, badge }: {
    icon: React.ComponentType<any>;
    title: string;
    panelId: string;
    badge?: React.ReactNode;
  }) => (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
      <Icon size={17} style={{ color: "#EC4899" }} />
      <h3 style={{ color: "#111827", fontWeight: 600, fontSize: "13px", flex: 1 }}>{title}</h3>
      {badge}
      <button
        onClick={() => setExpandedPanel(panelId)}
        style={{
          width: 26, height: 26, borderRadius: 7,
          background: "#FDF2F8", border: "none", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Maximize2 size={13} style={{ color: "#EC4899" }} />
      </button>
    </div>
  );

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-2xl" style={{ color: "#111827", fontWeight: 700 }}>AI Command Center</h1>
        <p style={{ color: "#6B7280", fontSize: "14px" }}>Trung tâm điều hành thông minh — Tổng quan toàn xã</p>
      </div>

      <div className="grid grid-cols-4 gap-4 h-[calc(100vh-200px)]">
        {/* Panel 1: AI Insights */}
        <div className="bg-white rounded-2xl p-4 flex flex-col gap-3 overflow-y-auto" style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}>
          <PanelHeader icon={Brain} title="AI Insights" panelId="insights" />
          <div className="space-y-2.5">
            {insights.map((ins, i) => (
              <div
                key={i}
                className="p-3 rounded-xl"
                style={{
                  background: ins.type === "error" ? "#FEF2F2" : ins.type === "warning" ? "#FFFBEB" : "#FDF2F8",
                  border: `1px solid ${ins.type === "error" ? "#FECACA" : ins.type === "warning" ? "#FDE68A" : "#F9A8D4"}`,
                }}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  {ins.type === "error" ? (
                    <AlertTriangle size={12} style={{ color: "#EF4444" }} />
                  ) : ins.type === "warning" ? (
                    <Clock size={12} style={{ color: "#F59E0B" }} />
                  ) : (
                    <Zap size={12} style={{ color: "#EC4899" }} />
                  )}
                  <span className="font-semibold" style={{
                    color: ins.type === "error" ? "#991B1B" : ins.type === "warning" ? "#92400E" : "#9D174D",
                    fontSize: "12px",
                  }}>
                    {ins.title}
                  </span>
                </div>
                <p style={{ color: "#374151", fontSize: "11px", lineHeight: 1.5 }}>{ins.desc}</p>
                <button className="mt-1.5 text-xs font-medium" style={{ color: ins.type === "error" ? "#EF4444" : ins.type === "warning" ? "#F59E0B" : "#EC4899", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", padding: 0 }}>
                  {ins.action} →
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Panel 2: Village Map */}
        <div className="bg-white rounded-2xl p-4 flex flex-col" style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}>
          <PanelHeader icon={MapPin} title="Bản đồ Thôn Trực tiếp" panelId="map" />
          <div
            className="flex-1 relative rounded-xl overflow-hidden"
            style={{ background: "linear-gradient(135deg, #FDF2F8 0%, #FCE7F3 50%, #F9A8D4 100%)", minHeight: "200px" }}
          >
            <div className="absolute inset-0 opacity-20">
              {[20, 40, 60, 80].map((y) => (
                <div key={y} className="absolute w-full h-px" style={{ top: `${y}%`, background: "rgba(190,24,93,0.3)" }} />
              ))}
            </div>
            <div className="absolute top-2 left-3 text-xs font-semibold" style={{ color: "#BE185D", opacity: 0.7 }}>
              Xã Ba Na
            </div>
            {villages.map((v) => (
              <div
                key={v.name}
                className="absolute flex flex-col items-center gap-0.5 cursor-pointer group"
                style={{ left: `${v.x}%`, top: `${v.y}%`, transform: "translate(-50%, -50%)" }}
              >
                <div
                  className="w-5 h-5 rounded-full border-2 border-white flex items-center justify-center transition-transform group-hover:scale-125"
                  style={{
                    background: statusColor[v.status as keyof typeof statusColor],
                    boxShadow: `0 0 8px ${statusColor[v.status as keyof typeof statusColor]}80`,
                  }}
                />
                <span
                  className="text-xs font-semibold px-1.5 py-0.5 rounded-md"
                  style={{ background: "rgba(255,255,255,0.9)", color: "#374151", fontSize: "9px" }}
                >
                  {v.name}
                </span>
              </div>
            ))}
          </div>
          <div className="flex gap-3 mt-3">
            {[
              { color: "#10B981", label: "Hoàn thành (5)" },
              { color: "#F59E0B", label: "Sắp hạn (3)" },
              { color: "#EF4444", label: "Quá hạn (2)" },
            ].map((l) => (
              <div key={l.label} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: l.color }} />
                <span style={{ color: "#6B7280", fontSize: "11px" }}>{l.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Panel 3: Quick Actions */}
        <div className="bg-white rounded-2xl p-4 flex flex-col gap-3" style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}>
          <PanelHeader icon={Zap} title="Thao tác Nhanh" panelId="actions" />
          <div className="space-y-2">
            {[
              { label: "Tạo Nhiệm vụ", icon: Plus, color: "#EC4899", bg: "#FDF2F8", screen: "tasks" as Screen },
              { label: "Nhắc Thôn Chậm", icon: Bell, color: "#F59E0B", bg: "#FFFBEB", screen: "notifications" as Screen },
              { label: "Tạo Báo cáo Tháng", icon: FileText, color: "#10B981", bg: "#ECFDF5", screen: "report-generator" as Screen },
              { label: "Xuất Dashboard", icon: Download, color: "#8B5CF6", bg: "#F5F3FF", screen: "analytics" as Screen },
              { label: "Mở AI Chat", icon: Bot, color: "#374151", bg: "#F3F4F6", screen: "ai-chatbot" as Screen },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.label}
                  onClick={() => onNavigate(action.screen)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left"
                  style={{ background: action.bg, border: "none", cursor: "pointer", fontFamily: "inherit" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.filter = "brightness(0.95)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.filter = "brightness(1)"; }}
                >
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: action.color }}>
                    <Icon size={15} style={{ color: "white" }} />
                  </div>
                  <span className="font-medium text-sm" style={{ color: "#374151" }}>{action.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Panel 4: AI Chat */}
        <div className="bg-white rounded-2xl flex flex-col overflow-hidden" style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}>
          <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ borderColor: "#F3F4F6" }}>
            <Bot size={17} style={{ color: "#EC4899" }} />
            <h3 className="font-semibold text-sm" style={{ color: "#111827", flex: 1 }}>AI Trợ lý</h3>
            <span className="px-2 py-0.5 rounded-full text-xs" style={{ background: "#ECFDF5", color: "#10B981" }}>
              Trực tuyến
            </span>
            <button
              onClick={() => setExpandedPanel("chat")}
              style={{ width: 26, height: 26, borderRadius: 7, background: "#FDF2F8", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", marginLeft: 4 }}
            >
              <Maximize2 size={13} style={{ color: "#EC4899" }} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                {msg.role === "ai" && (
                  <div className="w-6 h-6 rounded-full flex items-center justify-center mr-1.5 flex-shrink-0 mt-1" style={{ background: "linear-gradient(135deg, #BE185D, #EC4899)" }}>
                    <Bot size={12} style={{ color: "white" }} />
                  </div>
                )}
                <div
                  className="max-w-[85%] px-3 py-2 rounded-xl text-xs"
                  style={{
                    background: msg.role === "user" ? "linear-gradient(135deg, #BE185D, #EC4899)" : "#F9FAFB",
                    color: msg.role === "user" ? "white" : "#374151",
                    lineHeight: 1.6,
                    whiteSpace: "pre-line",
                    borderRadius: msg.role === "user" ? "12px 12px 0 12px" : "12px 12px 12px 0",
                  }}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>
          <div className="px-3 py-2 border-t" style={{ borderColor: "#F3F4F6" }}>
            <div className="flex flex-wrap gap-1 mb-2">
              {["Thôn chưa nộp?", "Báo cáo tháng 6", "Dữ liệu bất thường"].map((s) => (
                <button
                  key={s}
                  onClick={() => setChatInput(s)}
                  className="px-2 py-1 rounded-lg text-xs"
                  style={{ background: "#FDF2F8", color: "#BE185D", border: "none", cursor: "pointer", fontFamily: "inherit" }}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Hỏi AI..."
                className="flex-1 px-3 py-1.5 rounded-xl text-xs outline-none"
                style={{ background: "#F3F4F6", color: "#374151" }}
              />
              <button
                onClick={sendMessage}
                className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: "linear-gradient(135deg, #BE185D, #EC4899)", border: "none", cursor: "pointer" }}
              >
                <Send size={13} style={{ color: "white" }} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Expand Modal */}
      {expandedPanel && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)",
          zIndex: 9000, display: "flex", alignItems: "center", justifyContent: "center",
          backdropFilter: "blur(4px)",
        }}>
          <div style={{
            background: "white", borderRadius: 24, padding: 32,
            width: "75%", maxWidth: 800, maxHeight: "80vh",
            boxShadow: "0 32px 64px rgba(0,0,0,0.2)",
            display: "flex", flexDirection: "column",
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <h3 style={{ color: "#111827", fontWeight: 700, fontSize: "18px" }}>
                {expandedPanel === "insights" ? "AI Insights — Chi tiết"
                  : expandedPanel === "map" ? "Bản đồ Thôn — Toàn cảnh"
                  : expandedPanel === "actions" ? "Thao tác Nhanh"
                  : "AI Trợ lý — Cửa sổ Lớn"}
              </h3>
              <button
                onClick={() => setExpandedPanel(null)}
                style={{ background: "#F3F4F6", border: "none", cursor: "pointer", width: 32, height: 32, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                <X size={16} style={{ color: "#6B7280" }} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: "auto" }}>
              {expandedPanel === "insights" && (
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  {insights.map((ins, i) => (
                    <div key={i} style={{
                      padding: "16px 18px", borderRadius: 16,
                      background: ins.type === "error" ? "#FEF2F2" : ins.type === "warning" ? "#FFFBEB" : "#FDF2F8",
                      border: `1px solid ${ins.type === "error" ? "#FECACA" : ins.type === "warning" ? "#FDE68A" : "#F9A8D4"}`,
                    }}>
                      <div style={{ fontWeight: 700, fontSize: "14px", color: "#111827", marginBottom: 8 }}>{ins.title}</div>
                      <p style={{ color: "#374151", fontSize: "13px", lineHeight: 1.6 }}>{ins.desc}</p>
                      <button style={{ color: "#EC4899", fontSize: "13px", fontWeight: 600, background: "none", border: "none", cursor: "pointer", padding: 0, marginTop: 8, fontFamily: "inherit" }}>
                        {ins.action} →
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {expandedPanel === "chat" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {messages.map((msg, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
                      <div style={{
                        maxWidth: "75%", padding: "12px 16px", borderRadius: msg.role === "user" ? "16px 16px 0 16px" : "16px 16px 16px 0",
                        background: msg.role === "user" ? "linear-gradient(135deg, #BE185D, #EC4899)" : "#F9FAFB",
                        color: msg.role === "user" ? "white" : "#374151",
                        fontSize: "14px", lineHeight: 1.6, whiteSpace: "pre-line",
                      }}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
