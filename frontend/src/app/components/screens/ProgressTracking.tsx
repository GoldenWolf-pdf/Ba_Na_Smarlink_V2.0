import { useState, useEffect } from "react";
import { API_BASE_URL } from "@/config/api";
import { Clock, CheckCircle, Send, ThumbsUp, Calendar, Brain } from "lucide-react";

import { Screen, UserRole } from "@/app/types";

interface ProgressTrackingProps {
  onNavigate: (screen: Screen) => void;
  userRole?: UserRole;
}

interface ProgressCard {
  id: string;
  hamletId: string;
  hamletName: string;
  taskId: string;
  taskTitle: string;
  deadline: string;
  submitted: string;
  score: number | null;
  pct: number;
  status: "not-started" | "in-progress" | "submitted" | "approved";
}

const columns = [
  { id: "not-started", label: "Chưa bắt đầu", color: "#9CA3AF", bg: "#F9FAFB", icon: Clock },
  { id: "in-progress", label: "Đang thực hiện", color: "#BE185D", bg: "#FDF2F8", icon: Clock },
  { id: "submitted", label: "Đã nộp", color: "#F59E0B", bg: "#FFFBEB", icon: Send },
  { id: "approved", label: "Đã phê duyệt", color: "#10B981", bg: "#ECFDF5", icon: ThumbsUp },
];

export function ProgressTracking({ onNavigate, userRole }: ProgressTrackingProps) {
  const [villageData, setVillageData] = useState<ProgressCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const token = localStorage.getItem("access_token");
        const res = await fetch(`${API_BASE_URL}/api/progress/board`, {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setVillageData(data);
        }
      } catch (error) {
        console.error("Failed to fetch progress data", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProgress();
  }, []);

  if (isLoading) {
    return (
      <div className="p-6 flex justify-center items-center h-full text-gray-500">
        Đang tải dữ liệu tiến độ...
      </div>
    );
  }

  const approvedCount = villageData.filter(v => v.status === "approved").length;
  const submittedCount = villageData.filter(v => v.status === "submitted").length;
  const inProgressCount = villageData.filter(v => v.status === "in-progress").length;
  const notStartedCount = villageData.filter(v => v.status === "not-started").length;
  const totalCount = villageData.length;
  
  const completedCount = approvedCount + submittedCount;
  const approvedPct = totalCount > 0 ? (approvedCount / totalCount) * 100 : 0;
  const submittedPct = totalCount > 0 ? (submittedCount / totalCount) * 100 : 0;
  const inProgressPct = totalCount > 0 ? (inProgressCount / totalCount) * 100 : 0;
  const notStartedPct = totalCount > 0 ? (notStartedCount / totalCount) * 100 : 0;

  if (userRole === "village-head" || (userRole as string) === "hamlet") {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl" style={{ color: "#111827", fontWeight: 700 }}>
            Tiến độ của Thôn
          </h1>
          <p style={{ color: "#6B7280", fontSize: "14px" }}>
            Danh sách nhiệm vụ cần thực hiện
          </p>
        </div>

        <div className="space-y-4">
          {villageData.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center text-gray-500 shadow-sm border border-gray-100">
              Không có nhiệm vụ nào.
            </div>
          ) : (
            villageData.map(v => (
              <div key={v.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center justify-between transition-all hover:shadow-md">
                <div className="flex-1">
                  <div className="font-semibold text-lg text-gray-900 mb-1">{v.taskTitle}</div>
                  <div className="flex gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1"><Calendar size={14}/> Hạn chót: {v.deadline}</span>
                    {v.submitted && <span className="flex items-center gap-1"><Send size={14}/> Nộp: {v.submitted}</span>}
                  </div>
                  {v.score !== null && (
                    <div className="mt-2 text-xs font-medium px-2 py-1 bg-green-50 text-green-700 rounded-lg inline-flex items-center gap-1">
                      <Brain size={12}/> Điểm AI: {v.score}/100
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-24 bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div className="h-full bg-pink-600 transition-all" style={{ width: `${v.pct}%` }}/>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    v.status === 'approved' ? 'bg-green-100 text-green-700' :
                    v.status === 'submitted' ? 'bg-yellow-100 text-yellow-700' :
                    v.status === 'in-progress' ? 'bg-pink-100 text-pink-700' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {v.status === 'approved' ? 'Đã duyệt' :
                     v.status === 'submitted' ? 'Đã nộp' :
                     v.status === 'in-progress' ? 'Đang thực hiện' : 'Chưa bắt đầu'}
                  </span>
                  <button 
                    onClick={() => onNavigate("tasks")} 
                    className="px-4 py-2 bg-pink-600 text-white text-sm font-medium rounded-xl hover:bg-pink-700 transition-colors"
                  >
                    Xem chi tiết
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl" style={{ color: "#111827", fontWeight: 700 }}>
            Theo dõi Tiến độ
          </h1>
          <p style={{ color: "#6B7280", fontSize: "14px" }}>
            Kanban Board (Cấp Xã)
          </p>
        </div>
        <div className="flex gap-3 items-center">
          <div
            className="px-3 py-1.5 rounded-xl text-sm font-medium"
            style={{ background: "#ECFDF5", color: "#10B981" }}
          >
            {approvedCount} Đã phê duyệt
          </div>
          <div
            className="px-3 py-1.5 rounded-xl text-sm font-medium"
            style={{ background: "#FDF2F8", color: "#BE185D" }}
          >
            {inProgressCount} Đang thực hiện
          </div>
          <div
            className="px-3 py-1.5 rounded-xl text-sm font-medium"
            style={{ background: "#FEF2F2", color: "#EF4444" }}
          >
            {notStartedCount} Chưa bắt đầu
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-4 gap-4">
        {columns.map((col) => {
          const ColIcon = col.icon;
          const items = villageData.filter((v) => v.status === col.id);
          return (
            <div key={col.id} className="flex flex-col gap-3">
              {/* Column Header */}
              <div
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl"
                style={{ background: col.bg }}
              >
                <ColIcon size={16} style={{ color: col.color }} />
                <span className="font-semibold text-sm" style={{ color: col.color }}>
                  {col.label}
                </span>
                <span
                  className="ml-auto w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: col.color, color: "white" }}
                >
                  {items.length}
                </span>
              </div>

              {/* Cards */}
              <div className="space-y-3 min-h-32">
                {items.length === 0 ? (
                  <div className="text-center py-4 text-xs text-gray-400">
                    Trống
                  </div>
                ) : (
                  items.map((v) => (
                    <div
                      key={v.id}
                      className="bg-white rounded-xl p-4 cursor-pointer transition-all duration-200"
                      style={{
                        boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
                        border: "1px solid #F3F4F6",
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 16px rgba(190,24,93,0.12)";
                        (e.currentTarget as HTMLDivElement).style.transform = "translateY(-2px)";
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLDivElement).style.boxShadow = "0 1px 8px rgba(0,0,0,0.06)";
                        (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
                      }}
                    >
                      <div className="font-bold text-sm mb-2" style={{ color: "#111827" }} title={v.taskTitle}>
                        {v.taskTitle}
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5">
                          <Calendar size={11} style={{ color: "#9CA3AF" }} />
                          <span style={{ color: "#9CA3AF", fontSize: "11px" }}>HH: {v.deadline}</span>
                        </div>
                        {v.submitted && (
                          <div className="flex items-center gap-1.5">
                            <Send size={11} style={{ color: "#9CA3AF" }} />
                            <span style={{ color: "#9CA3AF", fontSize: "11px" }}>Nộp: {v.submitted}</span>
                          </div>
                        )}
                      </div>

                      {/* Progress bar */}
                      <div className="mt-3">
                        <div className="h-1.5 rounded-full" style={{ background: "#E5E7EB" }}>
                          <div
                            className="h-1.5 rounded-full transition-all"
                            style={{
                              width: `${v.pct}%`,
                              background: col.color,
                            }}
                          />
                        </div>
                        <div className="flex justify-between mt-1">
                          <span style={{ color: "#9CA3AF", fontSize: "10px" }}>Tiến độ</span>
                          <span style={{ color: col.color, fontSize: "10px", fontWeight: 600 }}>{v.pct}%</span>
                        </div>
                      </div>

                      {/* AI Score */}
                      {v.score !== null && (
                        <div
                          className="flex items-center gap-1.5 mt-2 px-2 py-1 rounded-lg"
                          style={{ background: v.score >= 85 ? "#ECFDF5" : v.score >= 70 ? "#FFFBEB" : "#FEF2F2" }}
                        >
                          <Brain size={11} style={{ color: v.score >= 85 ? "#10B981" : v.score >= 70 ? "#F59E0B" : "#EF4444" }} />
                          <span style={{ color: v.score >= 85 ? "#065F46" : v.score >= 70 ? "#92400E" : "#991B1B", fontSize: "11px", fontWeight: 600 }}>
                            AI Score: {v.score}/100
                          </span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary Table */}
      <div
        className="bg-white rounded-2xl p-5"
        style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
      >
        <h3 className="font-semibold mb-4" style={{ color: "#111827" }}>
          Tổng hợp Tiến độ Nộp báo cáo
        </h3>
        <div className="flex items-center gap-4">
          <div className="flex-1 h-4 rounded-full overflow-hidden" style={{ background: "#E5E7EB" }}>
            <div className="flex h-4">
              <div className="h-4" style={{ width: `${approvedPct}%`, background: "#10B981" }} />
              <div className="h-4" style={{ width: `${submittedPct}%`, background: "#F59E0B" }} />
              <div className="h-4" style={{ width: `${inProgressPct}%`, background: "#BE185D" }} />
              <div className="h-4" style={{ width: `${notStartedPct}%`, background: "#9CA3AF" }} />
            </div>
          </div>
          <span className="text-sm font-semibold" style={{ color: "#374151" }}>{completedCount}/{totalCount} hoàn thành</span>
        </div>
        <div className="flex gap-6 mt-3">
          {[
            { label: "Đã phê duyệt", count: approvedCount, color: "#10B981" },
            { label: "Đã nộp", count: submittedCount, color: "#F59E0B" },
            { label: "Đang thực hiện", count: inProgressCount, color: "#BE185D" },
            { label: "Chưa bắt đầu", count: notStartedCount, color: "#9CA3AF" },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: s.color }} />
              <span style={{ color: "#6B7280", fontSize: "13px" }}>
                {s.label}: <strong style={{ color: "#374151" }}>{s.count}</strong>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
