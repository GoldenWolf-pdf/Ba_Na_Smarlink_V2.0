import { useState } from "react";
import { Download, TrendingUp, Users, Home, Baby, Heart, Upload, FolderOpen, Brain, Sparkles, Maximize2, X, Loader2, CheckCircle } from "lucide-react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";

const populationData = [
  { month: "T1", population: 12450, poor: 890, children: 1230 },
  { month: "T2", population: 12480, poor: 875, children: 1220 },
  { month: "T3", population: 12510, poor: 862, children: 1215 },
  { month: "T4", population: 12530, poor: 850, children: 1208 },
  { month: "T5", population: 12560, poor: 841, children: 1202 },
  { month: "T6", population: 12590, poor: 828, children: 1198 },
];

const villageRankData = [
  { name: "Thôn 7", score: 97 },
  { name: "Thôn 2", score: 95 },
  { name: "Thôn 5", score: 88 },
  { name: "Thôn 6", score: 84 },
  { name: "Thôn 1", score: 78 },
  { name: "Thôn 9", score: 72 },
  { name: "Thôn 3", score: 68 },
  { name: "Thôn 8", score: 64 },
  { name: "Thôn 4", score: 55 },
  { name: "Thôn 10", score: 40 },
];

const pieData = [
  { name: "Đã nộp & duyệt", value: 63, color: "#10B981" },
  { name: "Đã nộp chưa duyệt", value: 17, color: "#F59E0B" },
  { name: "Chưa nộp", value: 20, color: "#E5E7EB" },
];

const kpis = [
  { label: "Tổng Dân số", value: "12,590", icon: Users, color: "#EC4899", bg: "#FDF2F8", change: "+40 so T5" },
  { label: "Hộ Nghèo", value: "828", icon: Home, color: "#EF4444", bg: "#FEF2F2", change: "-13 so T5" },
  { label: "Trẻ em", value: "1,198", icon: Baby, color: "#8B5CF6", bg: "#F5F3FF", change: "-4 so T5" },
  { label: "Người Cao tuổi", value: "1,560", icon: Heart, color: "#10B981", bg: "#ECFDF5", change: "+8 so T5" },
  { label: "Tỷ lệ Nộp BC", value: "80%", icon: TrendingUp, color: "#F59E0B", bg: "#FFFBEB", change: "+12% so T5" },
];

const analysisSteps = [
  "Tải dữ liệu lên",
  "Đọc và phân tích cấu trúc",
  "Tính toán thống kê",
  "Phát hiện xu hướng",
  "Tạo biểu đồ tự động",
  "Tạo nhận xét AI",
  "Hoàn thành",
];

type Phase = "select" | "analyzing" | "results";

export function Analytics() {
  const [phase, setPhase] = useState<Phase>("select");
  const [analysisStep, setAnalysisStep] = useState(0);
  const [analysisDone, setAnalysisDone] = useState(false);
  const [expandChart, setExpandChart] = useState<string | null>(null);

  const startAnalysis = () => {
    setPhase("analyzing");
    setAnalysisStep(0);
    setAnalysisDone(false);
    let step = 0;
    const interval = setInterval(() => {
      step++;
      setAnalysisStep(step);
      if (step >= analysisSteps.length - 1) {
        clearInterval(interval);
        setTimeout(() => {
          setAnalysisDone(true);
          setTimeout(() => setPhase("results"), 600);
        }, 400);
      }
    }, 450);
  };

  if (phase === "select") {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl" style={{ color: "#111827", fontWeight: 700 }}>Phân tích Dữ liệu</h1>
          <p style={{ color: "#6B7280", fontSize: "14px" }}>Tải dữ liệu lên để AI tự động tạo biểu đồ và phân tích</p>
        </div>

        <div className="grid grid-cols-2 gap-5">
          {/* Upload */}
          <div
            style={{
              background: "white", borderRadius: 20, padding: 28,
              border: "2px dashed #F9A8D4", boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
              cursor: "pointer", transition: "all 0.2s", textAlign: "center",
            }}
            onClick={startAnalysis}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLDivElement).style.borderColor = "#EC4899";
              (e.currentTarget as HTMLDivElement).style.background = "#FDF2F8";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLDivElement).style.borderColor = "#F9A8D4";
              (e.currentTarget as HTMLDivElement).style.background = "white";
            }}
          >
            <div style={{
              width: 64, height: 64, borderRadius: 18,
              background: "linear-gradient(135deg, #BE185D, #EC4899)",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 16px", boxShadow: "0 4px 12px rgba(190,24,93,0.3)",
            }}>
              <Upload size={28} style={{ color: "white" }} />
            </div>
            <h3 style={{ color: "#111827", fontWeight: 700, fontSize: "17px", marginBottom: 8 }}>
              Tải lên Dữ liệu Mới
            </h3>
            <p style={{ color: "#9CA3AF", fontSize: "13px", lineHeight: 1.6 }}>
              Kéo thả tệp Excel, CSV hoặc click để chọn. AI sẽ tự động phân tích và tạo biểu đồ.
            </p>
          </div>

          {/* Existing */}
          <div style={{ background: "white", borderRadius: 20, padding: 28, border: "2px solid #F3F4F6", boxShadow: "0 1px 8px rgba(0,0,0,0.06)" }}>
            <div style={{
              width: 64, height: 64, borderRadius: 18,
              background: "#F5F3FF",
              display: "flex", alignItems: "center", justifyContent: "center",
              marginBottom: 16,
            }}>
              <FolderOpen size={28} style={{ color: "#7C3AED" }} />
            </div>
            <h3 style={{ color: "#111827", fontWeight: 700, fontSize: "17px", marginBottom: 12 }}>
              Phân tích Dữ liệu Có Sẵn
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {[
                { label: "Dân số toàn xã T6/2026", size: "45 KB", type: "Dân số" },
                { label: "Hộ nghèo Q2/2026", size: "32 KB", type: "Xã hội" },
                { label: "Thống kê Y tế 2026", size: "28 KB", type: "Y tế" },
              ].map((f) => (
                <button
                  key={f.label}
                  onClick={startAnalysis}
                  style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "10px 12px", borderRadius: 10,
                    background: "#F9FAFB", border: "1.5px solid #F3F4F6",
                    cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s", textAlign: "left",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.background = "#FDF2F8";
                    (e.currentTarget as HTMLButtonElement).style.borderColor = "#F9A8D4";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.background = "#F9FAFB";
                    (e.currentTarget as HTMLButtonElement).style.borderColor = "#F3F4F6";
                  }}
                >
                  <Brain size={15} style={{ color: "#EC4899", flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ color: "#111827", fontSize: "13px", fontWeight: 500 }}>{f.label}</div>
                    <div style={{ color: "#9CA3AF", fontSize: "11px" }}>{f.size} • {f.type}</div>
                  </div>
                  <Sparkles size={13} style={{ color: "#EC4899" }} />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={{
          background: "linear-gradient(135deg, #FDF2F8, #F5F3FF)",
          borderRadius: 16, padding: "14px 20px",
          border: "1px solid #F9A8D4",
          display: "flex", alignItems: "center", gap: 14,
        }}>
          <Brain size={20} style={{ color: "#EC4899", flexShrink: 0 }} />
          <div style={{ color: "#9D174D", fontSize: "13px", lineHeight: 1.6 }}>
            <strong>AI Phân tích:</strong> Hệ thống sẽ tự động nhận diện loại dữ liệu, tạo biểu đồ phù hợp, và đưa ra nhận xét chuyên sâu bằng tiếng Việt.
          </div>
        </div>
      </div>
    );
  }

  if (phase === "analyzing") {
    return (
      <div className="p-6 flex items-center justify-center" style={{ minHeight: "60vh" }}>
        <div style={{
          background: "white", borderRadius: 24, padding: 40, maxWidth: 440, width: "100%",
          boxShadow: "0 8px 32px rgba(0,0,0,0.1)", textAlign: "center",
        }}>
          <div style={{
            width: 72, height: 72, borderRadius: "50%",
            background: "linear-gradient(135deg, #BE185D, #EC4899)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 20px",
            boxShadow: "0 8px 20px rgba(190,24,93,0.35)",
          }}>
            {analysisDone
              ? <CheckCircle size={32} style={{ color: "white" }} />
              : <Brain size={32} style={{ color: "white", animation: "pulse2 1.5s ease infinite" }} />
            }
          </div>
          <h2 style={{ color: "#111827", fontWeight: 700, fontSize: "20px", marginBottom: 6 }}>
            {analysisDone ? "Phân tích hoàn thành!" : "AI đang phân tích dữ liệu..."}
          </h2>
          <p style={{ color: "#9CA3AF", fontSize: "13px", marginBottom: 28 }}>
            Đang xử lý dân số toàn xã T6/2026
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {analysisSteps.map((step, i) => {
              const isDone = i < analysisStep;
              const isActive = i === analysisStep && !analysisDone;
              return (
                <div key={step} style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "9px 12px", borderRadius: 10,
                  background: isDone ? "#ECFDF5" : isActive ? "#FDF2F8" : "#F9FAFB",
                  border: `1px solid ${isDone ? "#6EE7B7" : isActive ? "#F9A8D4" : "#F3F4F6"}`,
                  transition: "all 0.3s",
                }}>
                  <div style={{
                    width: 22, height: 22, borderRadius: "50%",
                    background: isDone ? "#10B981" : isActive ? "#EC4899" : "#E5E7EB",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}>
                    {isDone
                      ? <CheckCircle size={13} style={{ color: "white" }} />
                      : isActive
                      ? <Loader2 size={13} style={{ color: "white", animation: "spin 1s linear infinite" }} />
                      : <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#9CA3AF" }} />
                    }
                  </div>
                  <span style={{
                    fontSize: "12px",
                    color: isDone ? "#10B981" : isActive ? "#BE185D" : "#9CA3AF",
                    fontWeight: isActive ? 600 : 400, flex: 1, textAlign: "left",
                  }}>
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <style>{`
          @keyframes pulse2 { 0%, 100% { transform: scale(1) } 50% { transform: scale(1.1) } }
          @keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        `}</style>
      </div>
    );
  }

  // Results
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl" style={{ color: "#111827", fontWeight: 700 }}>Phân tích Dữ liệu</h1>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
            <Sparkles size={13} style={{ color: "#EC4899" }} />
            <p style={{ color: "#EC4899", fontSize: "13px", fontWeight: 500 }}>AI đã phân tích xong • BI Dashboard — Dữ liệu tổng hợp toàn xã</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setPhase("select")}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "8px 16px", borderRadius: 10, background: "#FDF2F8",
              border: "1px solid #F9A8D4", cursor: "pointer", fontFamily: "inherit",
              color: "#BE185D", fontSize: "13px", fontWeight: 500,
            }}
          >
            <Upload size={13} />
            Phân tích tệp khác
          </button>
          <select className="px-3 py-2 rounded-xl text-sm outline-none" style={{ border: "1.5px solid #E5E7EB", color: "#374151", background: "white" }}>
            <option>2026</option>
            <option>2025</option>
          </select>
          <button style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 10, background: "#FDF2F8", border: "none", cursor: "pointer", color: "#BE185D", fontSize: "13px" }}>
            <Download size={13} />
            Excel
          </button>
          <button style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 10, background: "#FEF2F2", border: "none", cursor: "pointer", color: "#EF4444", fontSize: "13px" }}>
            <Download size={13} />
            PDF
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="flex gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="flex-1 bg-white rounded-2xl p-4" style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: kpi.bg }}>
                  <Icon size={15} style={{ color: kpi.color }} />
                </div>
                <span style={{ color: "#9CA3AF", fontSize: "12px" }}>{kpi.label}</span>
              </div>
              <div style={{ color: "#111827", fontWeight: 800, fontSize: "22px" }}>{kpi.value}</div>
              <div style={{ color: kpi.color, fontSize: "11px", fontWeight: 500 }}>{kpi.change}</div>
            </div>
          );
        })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 bg-white rounded-2xl p-5 relative" style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <div>
              <h3 style={{ color: "#111827", fontWeight: 600 }}>Xu hướng Dân số & Hộ nghèo</h3>
              <p style={{ color: "#9CA3AF", fontSize: "13px" }}>Tháng 1–6/2026</p>
            </div>
            <button
              onClick={() => setExpandChart("line")}
              style={{ width: 30, height: 30, borderRadius: 8, background: "#FDF2F8", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              <Maximize2 size={14} style={{ color: "#EC4899" }} />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={populationData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #E5E7EB", fontSize: "12px" }} />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Line type="monotone" dataKey="population" stroke="#EC4899" strokeWidth={2.5} dot={false} name="Dân số" />
              <Line type="monotone" dataKey="poor" stroke="#EF4444" strokeWidth={2} dot={false} name="Hộ nghèo" />
              <Line type="monotone" dataKey="children" stroke="#8B5CF6" strokeWidth={2} dot={false} name="Trẻ em" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-5 relative" style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <div>
              <h3 style={{ color: "#111827", fontWeight: 600 }}>Tỷ lệ Nộp BC</h3>
              <p style={{ color: "#9CA3AF", fontSize: "13px" }}>T6/2026</p>
            </div>
            <button
              onClick={() => setExpandChart("pie")}
              style={{ width: 30, height: 30, borderRadius: 8, background: "#FDF2F8", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              <Maximize2 size={14} style={{ color: "#EC4899" }} />
            </button>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={2}>
                {pieData.map((entry, i) => (<Cell key={i} fill={entry.color} />))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: "12px", fontSize: "12px" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1">
            {pieData.map((d) => (
              <div key={d.name} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                <span style={{ color: "#6B7280", fontSize: "11px" }}>{d.name}: <strong style={{ color: "#374151" }}>{d.value}%</strong></span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="bg-white rounded-2xl p-5 relative" style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <div>
            <h3 style={{ color: "#111827", fontWeight: 600 }}>Xếp hạng Thôn theo Điểm AI</h3>
            <p style={{ color: "#9CA3AF", fontSize: "13px" }}>Chất lượng báo cáo T6/2026</p>
          </div>
          <button
            onClick={() => setExpandChart("bar")}
            style={{ width: 30, height: 30, borderRadius: 8, background: "#FDF2F8", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <Maximize2 size={14} style={{ color: "#EC4899" }} />
          </button>
        </div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={villageRankData} barSize={28}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #E5E7EB", fontSize: "12px" }} />
            <Bar dataKey="score" name="AI Score" radius={[6, 6, 0, 0]} fill="#EC4899" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Expand Modal */}
      {expandChart && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)",
          zIndex: 9000, display: "flex", alignItems: "center", justifyContent: "center",
          backdropFilter: "blur(4px)",
        }}>
          <div style={{
            background: "white", borderRadius: 24, padding: 32,
            width: "80%", maxWidth: 900,
            boxShadow: "0 32px 64px rgba(0,0,0,0.2)",
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <h3 style={{ color: "#111827", fontWeight: 700, fontSize: "18px" }}>
                {expandChart === "line" ? "Xu hướng Dân số & Hộ nghèo"
                  : expandChart === "pie" ? "Tỷ lệ Nộp Báo cáo"
                  : "Xếp hạng Thôn theo Điểm AI"}
              </h3>
              <button onClick={() => setExpandChart(null)} style={{ background: "#F3F4F6", border: "none", cursor: "pointer", width: 32, height: 32, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <X size={16} style={{ color: "#6B7280" }} />
              </button>
            </div>
            <ResponsiveContainer width="100%" height={400}>
              {expandChart === "line" ? (
                <LineChart data={populationData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #E5E7EB" }} />
                  <Legend />
                  <Line type="monotone" dataKey="population" stroke="#EC4899" strokeWidth={3} name="Dân số" />
                  <Line type="monotone" dataKey="poor" stroke="#EF4444" strokeWidth={2.5} name="Hộ nghèo" />
                  <Line type="monotone" dataKey="children" stroke="#8B5CF6" strokeWidth={2.5} name="Trẻ em" />
                </LineChart>
              ) : expandChart === "pie" ? (
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={110} outerRadius={170} dataKey="value" paddingAngle={3}>
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: "12px" }} />
                  <Legend />
                </PieChart>
              ) : (
                <BarChart data={villageRankData} barSize={40}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #E5E7EB" }} />
                  <Bar dataKey="score" name="AI Score" radius={[8, 8, 0, 0]} fill="#EC4899" />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
