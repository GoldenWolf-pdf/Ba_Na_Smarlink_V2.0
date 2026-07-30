import { useState, useEffect } from "react";
import { API_BASE_URL } from "@/config/api";
import {
  Plus,
  Search,
  Filter,
  Eye,
  Edit2,
  Pin,
  Calendar,
  Users,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
  X,
  FileText,
  Tag,
  AlarmClock,
  Hash,
  Trash2,
} from "lucide-react";
import { CreateTaskModal } from "../CreateTaskModal";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../ui/alert-dialog";

import { Screen, UserRole } from "@/app/types";

interface TaskManagementProps {
  onNavigate: (screen: Screen, params?: any) => void;
  userRole?: UserRole;
}

const statusMap = {
  COMPLETED: { label: "Hoàn thành", color: "#10B981", bg: "#ECFDF5", icon: CheckCircle },
  IN_PROGRESS: { label: "Đang thực hiện", color: "#EC4899", bg: "#FDF2F8", icon: Clock },
  OVERDUE: { label: "Quá hạn", color: "#EF4444", bg: "#FEF2F2", icon: AlertCircle },
  DRAFT: { label: "Bản nháp", color: "#9CA3AF", bg: "#F3F4F6", icon: XCircle },
  CANCELLED: { label: "Đã hủy", color: "#6B7280", bg: "#E5E7EB", icon: XCircle },
};

export function TaskManagement({ onNavigate, userRole = "official" }: TaskManagementProps) {
  const [tasks, setTasks] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [pinnedIds, setPinnedIds] = useState<Set<string>>(new Set());
  
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);

  const isVillageHead = userRole === "village-head";

  const fetchTasks = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/api/report-tasks`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch (error) {
      console.error("Lỗi khi tải danh sách nhiệm vụ:", error);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/api/report-tasks/${id}`, {
        method: "DELETE",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        fetchTasks();
      } else {
        alert("Xóa thất bại");
      }
    } catch (error) {
      console.error("Lỗi xóa nhiệm vụ:", error);
    }
  };

  const togglePin = (id: string) => {
    setPinnedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filtered = tasks
    .filter((t) => {
      const matchSearch = t.title?.toLowerCase().includes(search.toLowerCase()) || 
                          t.description?.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === "all" || t.status === statusFilter;
      return matchSearch && matchStatus;
    })
    .sort((a, b) => {
      const aPinned = pinnedIds.has(a.id) ? 1 : 0;
      const bPinned = pinnedIds.has(b.id) ? 1 : 0;
      if (bPinned !== aPinned) return bPinned - aPinned;
      
      // Sort by create date
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const officialHeaders = ["Tên Nhiệm vụ", "Danh mục", "Ngày tạo", "Hạn chót", "Trạng thái", "Thao tác"];
  const villageHeaders = ["Tên Nhiệm vụ", "Danh mục", "Ngày tạo", "Hạn chót", "Trạng thái", "Thao tác"];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl" style={{ color: "#111827", fontWeight: 700 }}>
            {isVillageHead ? "Nhiệm vụ được Giao" : "Quản lý Nhiệm vụ"}
          </h1>
          <p style={{ color: "#6B7280", fontSize: "14px" }}>
            {isVillageHead ? "Danh sách nhiệm vụ báo cáo từ Cán bộ xã" : "Tạo và theo dõi nhiệm vụ cho các thôn"}
          </p>
        </div>
        {!isVillageHead && (
          <button
            onClick={() => { setEditingTask(null); setShowCreateTask(true); }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200"
            style={{ background: "linear-gradient(135deg, #BE185D, #EC4899)", boxShadow: "0 4px 12px rgba(190,24,93,0.3)" }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "#BE185D";
              (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.background = "linear-gradient(135deg, #BE185D, #EC4899)";
              (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
            }}
          >
            <Plus size={16} />
            Tạo Nhiệm vụ Mới
          </button>
        )}
      </div>

      <div
        className="bg-white rounded-2xl p-4 flex items-center gap-4"
        style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
      >
        <div className="flex-1 relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#9CA3AF" }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm nhiệm vụ..."
            className="w-full pl-9 pr-4 py-2 rounded-xl text-sm outline-none"
            style={{ background: "#F3F4F6", border: "1.5px solid transparent", color: "#374151" }}
            onFocus={(e) => {
              (e.target as HTMLInputElement).style.border = "1.5px solid #EC4899";
              (e.target as HTMLInputElement).style.background = "#fff";
            }}
            onBlur={(e) => {
              (e.target as HTMLInputElement).style.border = "1.5px solid transparent";
              (e.target as HTMLInputElement).style.background = "#F3F4F6";
            }}
          />
        </div>
        <div className="flex items-center gap-2">
          {["all", "IN_PROGRESS", "DRAFT", "COMPLETED", "OVERDUE"].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all"
              style={{
                background: statusFilter === s ? "linear-gradient(135deg, #BE185D, #EC4899)" : "#F3F4F6",
                color: statusFilter === s ? "white" : "#6B7280",
              }}
            >
              {s === "all" ? "Tất cả" : statusMap[s as keyof typeof statusMap]?.label}
            </button>
          ))}
        </div>
      </div>

      <div
        className="bg-white rounded-2xl overflow-hidden"
        style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
      >
        <table className="w-full">
          <thead>
            <tr style={{ background: "#F9FAFB", borderBottom: "1px solid #E5E7EB" }}>
              {(isVillageHead ? villageHeaders : officialHeaders).map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider"
                  style={{ color: "#6B7280" }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((task, i) => {
              const statusKey = (task.status as keyof typeof statusMap) || "DRAFT";
              const status = statusMap[statusKey] || statusMap.DRAFT;
              const StatusIcon = status.icon;
              const isPinned = pinnedIds.has(task.id);
              
              const createdStr = new Date(task.createdAt).toLocaleDateString("vi-VN");
              const deadlineStr = new Date(task.dueDate).toLocaleDateString("vi-VN");

              return (
                <tr
                  key={task.id}
                  style={{ borderBottom: i < filtered.length - 1 ? "1px solid #F3F4F6" : "none" }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLTableRowElement).style.background = "#FAFAFA")}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLTableRowElement).style.background = "transparent")}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {isPinned && <Pin size={11} style={{ color: "#BE185D", flexShrink: 0 }} fill="#BE185D" />}
                      <div className="font-medium text-sm" style={{ color: "#111827" }}>{task.title}</div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 rounded-lg text-xs font-medium" style={{ background: "#F3F4F6", color: "#374151" }}>
                      Báo cáo xã
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm" style={{ color: "#6B7280" }}>
                    <div className="flex items-center gap-1.5">
                      <Calendar size={13} />
                      {createdStr}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm" style={{ color: task.status === "OVERDUE" ? "#EF4444" : "#6B7280" }}>
                    <div className="flex items-center gap-1.5">
                      <Calendar size={13} />
                      {deadlineStr}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium w-fit"
                      style={{ background: status.bg, color: status.color }}
                    >
                      <StatusIcon size={12} />
                      {status.label}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {isVillageHead ? (
                        <>
                          <button
                            className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                            style={{ background: "#EFF6FF" }}
                            title="Xem chi tiết"
                            onClick={() => onNavigate("report-details", { taskId: task.id })}
                          >
                            <Eye size={13} style={{ color: "#3B82F6" }} />
                          </button>
                          <button
                            className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                            style={{ background: "#FDF2F8" }}
                            title="Điền dữ liệu"
                            onClick={() => onNavigate("data-entry", { taskId: task.id })}
                          >
                            <Edit2 size={13} style={{ color: "#BE185D" }} />
                          </button>
                          <button
                            className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                            style={{ background: isPinned ? "#FDF2F8" : "#F3F4F6" }}
                            title={isPinned ? "Bỏ ghim" : "Ghim nhiệm vụ"}
                            onClick={() => togglePin(task.id)}
                          >
                            <Pin size={13} style={{ color: isPinned ? "#BE185D" : "#9CA3AF" }} fill={isPinned ? "#BE185D" : "none"} />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                            style={{ background: "#EFF6FF", border: "none", cursor: "pointer" }}
                            title="Xem chi tiết báo cáo"
                            onClick={() => onNavigate("data-review-workspace", { taskId: task.id })}
                          >
                            <Eye size={13} style={{ color: "#3B82F6" }} />
                          </button>
                          <button
                            className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                            style={{ background: "#F3F4F6", border: "none", cursor: "pointer" }}
                            title="Chỉnh sửa"
                            onClick={() => { setEditingTask(task); setShowCreateTask(true); }}
                          >
                            <Edit2 size={13} style={{ color: "#6B7280" }} />
                          </button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <button
                                className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                                style={{ background: "#FEF2F2", border: "none", cursor: "pointer" }}
                                title="Xóa"
                              >
                                <Trash2 size={13} style={{ color: "#EF4444" }} />
                              </button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Bạn có chắc chắn muốn xóa nhiệm vụ này?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Hành động này sẽ xóa nhiệm vụ khỏi danh sách. Bạn không thể hoàn tác.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Hủy</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(task.id)} style={{ background: "#EF4444", color: "white" }}>
                                  Xác nhận xóa
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="px-4 py-3 flex items-center justify-between" style={{ borderTop: "1px solid #F3F4F6" }}>
          <p style={{ color: "#9CA3AF", fontSize: "13px" }}>
            Hiển thị {filtered.length}/{tasks.length} nhiệm vụ
          </p>
        </div>
      </div>

      {showCreateTask && (
        <CreateTaskModal
          taskToEdit={editingTask}
          onClose={() => setShowCreateTask(false)}
          onSuccess={() => {
            setShowCreateTask(false);
            fetchTasks();
          }}
        />
      )}
    </div>
  );
}
