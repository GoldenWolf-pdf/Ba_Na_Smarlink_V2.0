import { useEffect, useState } from "react";
import {
  CheckSquare,
  FileText,
  Clock,
  AlertTriangle,
  TrendingUp,
  Plus,
  RefreshCw,
  LayoutDashboard,
  Bot,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

type Screen =
  | "login" | "dashboard" | "tasks" | "reports" | "progress"
  | "ai-validation" | "analytics" | "data-repository" | "ai-assistant"
  | "notifications" | "administration" | "profile" | "village-dashboard"
  | "ai-command-center" | "ai-chatbot" | "report-details" | "report-generator"
  | "user-management" | "activity-history";

interface DashboardProps {
  onNavigate: (screen: Screen) => void;
}

interface ActivityLog {
  id: number;
  action: string;
  entityName: string;
  createdAt: string;
  user: {
    fullName: string;
    role: { code: string; name: string };
  };
}
export function Dashboard({ onNavigate }: DashboardProps) {
  const [data, setData] = useState({
    kpis: {
      totalTasks: 0,
      completedSubmissions: 0,
      draftSubmissions: 0,
      overdueTasks: 0,
    },
    submissionData: [] as any[],
    trendData: [] as any[],
  });
  const [loading, setLoading] = useState(true);
  const [activities, setActivities] = useState<ActivityLog[]>([]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const result = await res.json();
        setData(result);
      }
    } catch (error) {
      console.error("Lỗi lấy dữ liệu Dashboard", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchActivities = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/activity-logs`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setActivities(data);
      }
    } catch (error) {
      console.error("Lỗi lấy lịch sử hoạt động", error);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    fetchActivities();
  }, []);

  const kpiCards = [
    {
      title: "Tổng Nhiệm vụ",
      value: data.kpis.totalTasks.toString(),
      change: "0",
      changeType: "up" as const,
      sub: "hiện tại",
      icon: CheckSquare,
      color: "#EC4899",
      bg: "#FDF2F8",
    },
    {
      title: "Báo cáo Hoàn thành",
      value: data.kpis.completedSubmissions.toString(),
      change: "0",
      changeType: "up" as const,
      sub: "hiện tại",
      icon: FileText,
      color: "#10B981",
      bg: "#ECFDF5",
    },
    {
      title: "Báo cáo Lưu nháp",
      value: data.kpis.draftSubmissions.toString(),
      change: "0",
      changeType: "down" as const,
      sub: "đang xử lý",
      icon: Clock,
      color: "#F59E0B",
      bg: "#FFFBEB",
    },
    {
      title: "Báo cáo Quá hạn",
      value: data.kpis.overdueTasks.toString(),
      change: "0",
      changeType: "up" as const,
      sub: "cần xử lý ngay",
      icon: AlertTriangle,
      color: "#EF4444",
      bg: "#FEF2F2",
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl" style={{ color: "#111827", fontWeight: 700 }}>
            Dashboard
          </h1>
          <p style={{ color: "#6B7280", fontSize: "14px" }}>
            Tổng quan hoạt động — Thứ Sáu, 03 tháng 7, 2026
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors"
            style={{ background: "#F3F4F6", color: "#374151" }}
          >
            <RefreshCw size={15} />
            Làm mới
          </button>
          <button
            onClick={() => onNavigate("ai-command-center")}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white transition-colors"
            style={{ background: "linear-gradient(135deg, #BE185D, #EC4899)", boxShadow: "0 4px 12px rgba(190,24,93,0.3)" }}
          >
            <Zap size={15} />
            AI Command Center
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-2xl p-5 bg-white transition-all duration-200 cursor-pointer"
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
              <div className="flex items-start justify-between mb-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: card.bg }}
                >
                  <Icon size={20} style={{ color: card.color }} />
                </div>
                <div
                  className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium"
                  style={{
                    background: card.changeType === "up" && card.title === "Báo cáo Quá hạn"
                      ? "#FEF2F2"
                      : card.changeType === "up"
                      ? "#ECFDF5"
                      : "#ECFDF5",
                    color: card.changeType === "up" && card.title === "Báo cáo Quá hạn"
                      ? "#EF4444"
                      : card.changeType === "up"
                      ? "#10B981"
                      : "#10B981",
                  }}
                >
                  {card.changeType === "up" ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                  {card.change}
                </div>
              </div>
              <div className="text-3xl font-bold mb-1" style={{ color: "#111827" }}>
                {card.value}
              </div>
              <div className="text-sm font-medium mb-0.5" style={{ color: "#374151" }}>
                {card.title}
              </div>
              <div className="text-xs" style={{ color: "#9CA3AF" }}>
                {card.sub}
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-3 gap-4">
        {/* Submission Progress Bar Chart */}
        <div
          className="col-span-2 bg-white rounded-2xl p-5"
          style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold" style={{ color: "#111827" }}>
                Tiến độ Nộp báo cáo theo Thôn
              </h3>
              <p style={{ color: "#9CA3AF", fontSize: "13px" }}>Tháng 6/2026</p>
            </div>
            <span
              className="px-3 py-1 rounded-full text-xs font-medium"
              style={{ background: "#FDF2F8", color: "#BE185D" }}
            >
              8/10 thôn hoàn thành
            </span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.submissionData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #E5E7EB",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  fontSize: "13px",
                }}
              />
              <Bar dataKey="submitted" fill="#EC4899" radius={[6, 6, 0, 0]} name="Đã nộp" />
              <Bar dataKey="total" fill="#E5E7EB" radius={[6, 6, 0, 0]} name="Tổng" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly Trend */}
        <div
          className="bg-white rounded-2xl p-5"
          style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
        >
          <div className="mb-4">
            <h3 className="font-semibold" style={{ color: "#111827" }}>
              Xu hướng Báo cáo
            </h3>
            <p style={{ color: "#9CA3AF", fontSize: "13px" }}>Năm 2026</p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={data.trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #E5E7EB",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  fontSize: "13px",
                }}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#EC4899"
                strokeWidth={2.5}
                dot={{ fill: "#EC4899", r: 4 }}
                activeDot={{ r: 6 }}
                name="Báo cáo"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI Insights + Activities + Quick Actions */}
      <div className="grid grid-cols-3 gap-4">
        {/* AI Insight Card */}
        <div
          className="bg-white rounded-2xl p-5"
          style={{
            boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
            border: "1px solid #F3F4F6",
            background: "linear-gradient(135deg, #EFF6FF 0%, #ffffff 60%)",
          }}
        >
          <div className="flex items-center gap-2 mb-4">
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #BE185D, #EC4899)" }}
            >
              <Bot size={16} className="text-white" />
            </div>
            <div>
              <div className="font-semibold text-sm" style={{ color: "#111827" }}>
                AI Insights
              </div>
              <div style={{ color: "#9CA3AF", fontSize: "11px" }}>Cập nhật lúc 09:30</div>
            </div>
          </div>
          <div className="space-y-3">
            <div
              className="flex items-start gap-3 p-3 rounded-xl"
              style={{ background: "#FEF2F2" }}
            >
              <AlertTriangle size={14} style={{ color: "#EF4444", marginTop: "1px", flexShrink: 0 }} />
              <p style={{ color: "#374151", fontSize: "13px", lineHeight: "1.5" }}>
                AI phát hiện <strong>2 báo cáo bất thường</strong> cần xem xét
              </p>
            </div>
            <div
              className="flex items-start gap-3 p-3 rounded-xl"
              style={{ background: "#FFFBEB" }}
            >
              <Clock size={14} style={{ color: "#F59E0B", marginTop: "1px", flexShrink: 0 }} />
              <p style={{ color: "#374151", fontSize: "13px", lineHeight: "1.5" }}>
                <strong>Thôn 4</strong> chưa nộp báo cáo — Hạn chót hôm nay
              </p>
            </div>
            <div
              className="flex items-start gap-3 p-3 rounded-xl"
              style={{ background: "#FEF2F2" }}
            >
              <TrendingUp size={14} style={{ color: "#EF4444", marginTop: "1px", flexShrink: 0 }} />
              <p style={{ color: "#374151", fontSize: "13px", lineHeight: "1.5" }}>
                Dữ liệu <strong>Thôn 8</strong> có sai lệch so với tháng trước
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate("ai-command-center")}
            className="w-full mt-4 py-2 rounded-xl text-sm font-medium transition-all"
            style={{ background: "linear-gradient(135deg, #BE185D, #EC4899)", color: "white", border: "none", cursor: "pointer", fontFamily: "inherit" }}
          >
            Xem AI Command Center
          </button>
        </div>

        {/* Recent Activities */}
        <div
          className="col-span-2 bg-white rounded-2xl p-5"
          style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold" style={{ color: "#111827" }}>
              Hoạt động Gần đây
            </h3>
            <button
              onClick={() => onNavigate("activity-history")}
              style={{ color: "#EC4899", fontSize: "13px", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit" }}
            >
              Xem tất cả →
            </button>
          </div>
          <div className="space-y-3">
            {activities.length === 0 ? (
              <div className="text-center py-4 text-sm text-gray-500">Chưa có hoạt động nào</div>
            ) : activities.map((activity, i) => {
              // Quick logic to decide color based on action type
              const isDanger = activity.action.includes('DELETE') || activity.action.includes('CANCEL');
              const isSuccess = activity.action.includes('SUBMIT') || activity.action.includes('COMPLETE');
              const color = isSuccess ? "#10B981" : isDanger ? "#EF4444" : "#EC4899";
              
              const dateObj = new Date(activity.createdAt);
              const timeStr = dateObj.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
              
              return (
              <div key={activity.id} className="flex items-start gap-3">
                <div className="flex flex-col items-center">
                  <div
                    className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                    style={{ background: color }}
                  />
                  {i < activities.length - 1 && (
                    <div className="w-px flex-1 mt-1" style={{ background: "#F3F4F6", minHeight: "16px" }} />
                  )}
                </div>
                <div className="flex-1 pb-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium" style={{ color: "#111827" }}>
                      {activity.user.fullName}
                    </span>
                    <span className="text-xs" style={{ color: "#9CA3AF" }}>
                      {timeStr}
                    </span>
                  </div>
                  <p style={{ color: "#6B7280", fontSize: "13px" }}>{activity.action} - {activity.entityName}</p>
                </div>
              </div>
            )})}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div
        className="bg-white rounded-2xl p-5"
        style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
      >
        <h3 className="font-semibold mb-4" style={{ color: "#111827" }}>
          Thao tác Nhanh
        </h3>
        <div className="flex gap-3">
          {[
            { label: "Tạo Nhiệm vụ", icon: Plus, screen: "tasks" as Screen, color: "#BE185D", bg: "#FDF2F8" },
            { label: "Tạo Báo cáo", icon: FileText, screen: "report-generator" as Screen, color: "#10B981", bg: "#ECFDF5" },
            { label: "Xem Dashboard", icon: LayoutDashboard, screen: "analytics" as Screen, color: "#8B5CF6", bg: "#F5F3FF" },
            { label: "Mở AI Trợ lý", icon: Bot, screen: "ai-chatbot" as Screen, color: "#F59E0B", bg: "#FFFBEB" },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                onClick={() => onNavigate(action.screen)}
                className="flex-1 flex flex-col items-center gap-2 py-4 rounded-xl transition-all duration-200"
                style={{ background: action.bg }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-2px)";
                  (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 4px 12px rgba(0,0,0,0.08)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
                  (e.currentTarget as HTMLButtonElement).style.boxShadow = "none";
                }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: action.color }}
                >
                  <Icon size={18} className="text-white" />
                </div>
                <span style={{ color: "#374151", fontSize: "13px", fontWeight: 500 }}>
                  {action.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
