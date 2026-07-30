import { useState, useRef, useEffect, useCallback } from "react";
import { API_BASE_URL } from "@/config/api";
import { useToast } from "@/app/components/Toast";
import {
  ChevronLeft,
  Save,
  Send,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  Flag,
  Highlighter,
  CopyCheck,
  MessageSquare,
  Upload,
  FileText,
  FileImage,
  X,
  Cloud,
  Tag,
  Calendar,
  AlarmClock,
  Sparkles,
} from "lucide-react";

import { Screen } from "@/app/types";

interface DataEntryPageProps {
  onNavigate: (screen: Screen) => void;
  taskId?: string | null;
}

interface FieldValue {
  id: number;
  name: string;
  unit: string;
  required: boolean;
  value: string;
  highlighted: boolean;
  comment: string;
  lastEditedBy: string;
  lastEditedAt: string;
  validationState: "idle" | "valid" | "warning" | "error";
  validationMsg: string;
  flagged: boolean;
}

const initialFields: FieldValue[] = [
  { id: 1, name: "Tổng dân số", unit: "người", required: true, value: "", highlighted: false, comment: "", lastEditedBy: "Nguyễn Văn A", lastEditedAt: "03/07/2026 08:30", validationState: "idle", validationMsg: "", flagged: false },
  { id: 2, name: "Nam", unit: "người", required: true, value: "", highlighted: false, comment: "", lastEditedBy: "Nguyễn Văn A", lastEditedAt: "03/07/2026 08:30", validationState: "idle", validationMsg: "", flagged: false },
  { id: 3, name: "Nữ", unit: "người", required: true, value: "", highlighted: false, comment: "", lastEditedBy: "Nguyễn Văn A", lastEditedAt: "03/07/2026 08:30", validationState: "idle", validationMsg: "", flagged: false },
  { id: 4, name: "Hộ nghèo", unit: "hộ", required: true, value: "", highlighted: false, comment: "", lastEditedBy: "—", lastEditedAt: "Chưa cập nhật", validationState: "idle", validationMsg: "", flagged: false },
  { id: 5, name: "Trẻ em dưới 6 tuổi", unit: "trẻ", required: true, value: "", highlighted: false, comment: "", lastEditedBy: "—", lastEditedAt: "Chưa cập nhật", validationState: "idle", validationMsg: "", flagged: false },
  { id: 6, name: "Người cao tuổi (trên 60)", unit: "người", required: false, value: "", highlighted: false, comment: "", lastEditedBy: "—", lastEditedAt: "Chưa cập nhật", validationState: "idle", validationMsg: "", flagged: false },
  { id: 7, name: "Người khuyết tật", unit: "người", required: false, value: "", highlighted: false, comment: "", lastEditedBy: "—", lastEditedAt: "Chưa cập nhật", validationState: "idle", validationMsg: "", flagged: false },
  { id: 8, name: "Trẻ em suy dinh dưỡng", unit: "trẻ", required: false, value: "", highlighted: false, comment: "", lastEditedBy: "—", lastEditedAt: "Chưa cập nhật", validationState: "idle", validationMsg: "", flagged: false },
];

type FilterTab = "all" | "completed" | "incomplete" | "flagged";

interface FloatingToolbarProps {
  position: { x: number; y: number } | null;
  onHighlight: () => void;
  onQuickFill: () => void;
  onComment: () => void;
  isHighlighted: boolean;
  isQuickFillMode: boolean;
}

function FloatingToolbar({ position, onHighlight, onQuickFill, onComment, isHighlighted, isQuickFillMode }: FloatingToolbarProps) {
  if (!position) return null;
  return (
    <div
      style={{
        position: "fixed",
        left: position.x,
        top: position.y - 48,
        zIndex: 9000,
        background: "white",
        borderRadius: 12,
        boxShadow: "0 8px 24px rgba(0,0,0,0.14), 0 0 0 1px rgba(0,0,0,0.06)",
        display: "flex",
        alignItems: "center",
        gap: 2,
        padding: "4px 6px",
        animation: "toolbarFade 0.15s ease",
      }}
    >
      <button
        onClick={onHighlight}
        title="Đánh dấu nổi bật"
        style={{
          width: 32, height: 32, borderRadius: 8,
          background: isHighlighted ? "#FEF9C3" : "transparent",
          border: "none", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "background 0.15s",
        }}
        onMouseEnter={(e) => { if (!isHighlighted) (e.currentTarget as HTMLButtonElement).style.background = "#F3F4F6"; }}
        onMouseLeave={(e) => { if (!isHighlighted) (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
      >
        <Highlighter size={14} style={{ color: isHighlighted ? "#CA8A04" : "#6B7280" }} />
      </button>
      <div style={{ width: 1, height: 20, background: "#E5E7EB" }} />
      <button
        onClick={onQuickFill}
        title="Điền nhanh — áp dụng giá trị này sang ô khác"
        style={{
          width: 32, height: 32, borderRadius: 8,
          background: isQuickFillMode ? "#FDF2F8" : "transparent",
          border: "none", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "background 0.15s",
        }}
        onMouseEnter={(e) => { if (!isQuickFillMode) (e.currentTarget as HTMLButtonElement).style.background = "#F3F4F6"; }}
        onMouseLeave={(e) => { if (!isQuickFillMode) (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
      >
        <CopyCheck size={14} style={{ color: isQuickFillMode ? "#BE185D" : "#6B7280" }} />
      </button>
      <div style={{ width: 1, height: 20, background: "#E5E7EB" }} />
      <button
        onClick={onComment}
        title="Thêm ghi chú cho ô này"
        style={{
          width: 32, height: 32, borderRadius: 8,
          background: "transparent",
          border: "none", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center",
          transition: "background 0.15s",
        }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "#F3F4F6"; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
      >
        <MessageSquare size={14} style={{ color: "#6B7280" }} />
      </button>
      <style>{`@keyframes toolbarFade { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  );
}

export function DataEntryPage({ onNavigate, taskId }: DataEntryPageProps) {
  const { showToast } = useToast();
  const [fields, setFields] = useState<FieldValue[]>(initialFields);
  const [search, setSearch] = useState("");
  const [filterTab, setFilterTab] = useState<FilterTab>("all");
  const [notes, setNotes] = useState("");
  const [autoSaveTime, setAutoSaveTime] = useState("09:42");
  const [toolbarPos, setToolbarPos] = useState<{ x: number; y: number } | null>(null);
  const [toolbarFieldId, setToolbarFieldId] = useState<number | null>(null);
  const [quickFillMode, setQuickFillMode] = useState(false);
  const [quickFillValue, setQuickFillValue] = useState("");
  const [commentFieldId, setCommentFieldId] = useState<number | null>(null);
  const [commentDraft, setCommentDraft] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<{ id: string, name: string }[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  
  const [taskData, setTaskData] = useState<any>(null);
  const [submission, setSubmission] = useState<any>(null);
  const [taskAttachments, setTaskAttachments] = useState<any[]>([]);

  // Auto save to local storage when fields change
  useEffect(() => {
    if (taskId && fields !== initialFields) {
      localStorage.setItem(`draft_${taskId}`, JSON.stringify(fields));
    }
  }, [taskId, fields]);

  // Fetch initial data
  useEffect(() => {
    if (!taskId) return;
    const fetchSubmission = async () => {
      try {
        const token = localStorage.getItem("access_token");
        const res = await fetch(`${API_BASE_URL}/api/reports/submissions/${taskId}`, {
          headers: { "Authorization": `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setTaskData(data.task);
          if (data.task?.attachments) {
            setTaskAttachments(data.task.attachments);
          }
          if (data.submission) {
            setSubmission(data.submission);
            if (data.submission.attachments) {
              const files = data.submission.attachments
                .filter((a: any) => a.mimeType !== 'application/json')
                .map((a: any) => ({ id: a.id, name: a.fileName }));
              setUploadedFiles(files);
            }
          }
          
          // Check local storage for cached draft first
          const cachedDraft = localStorage.getItem(`draft_${taskId}`);
          if (cachedDraft) {
            try {
              setFields(JSON.parse(cachedDraft));
              return; // skip loading from API if we have local draft
            } catch(e) {}
          }
          
          if (data.formData && data.formData.length > 0) {
            setFields(data.formData);
          } else if (data.task?.description) {
            try {
              // Parse field definition from description if available
              const parsedDesc = JSON.parse(data.task.description);
              if (parsedDesc.fields && Array.isArray(parsedDesc.fields)) {
                 setFields(parsedDesc.fields.map((f: any, idx: number) => ({
                    id: idx + 1,
                    name: f.name,
                    unit: f.unit || "",
                    required: f.required || false,
                    value: "",
                    highlighted: false,
                    comment: "",
                    lastEditedBy: "—",
                    lastEditedAt: "Chưa cập nhật",
                    validationState: "idle",
                    validationMsg: "",
                    flagged: false
                 })));
              }
            } catch(e) {
               // Ignore if not json
            }
          }
        }
      } catch (error) {
        console.error("Lỗi tải dữ liệu báo cáo", error);
      }
    };
    fetchSubmission();
  }, [taskId]);

  const saveSubmission = async (isSubmit: boolean) => {
    if (!taskId) return;
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/api/reports/submissions/${taskId}`, {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          formData: fields,
          submit: isSubmit
        })
      });
      if (res.ok) {
        showToast("success", isSubmit ? "Đã nộp báo cáo!" : "Đã lưu nháp!");
        if (isSubmit) {
          localStorage.removeItem(`draft_${taskId}`);
          onNavigate("tasks");
        } else {
          // Refresh dữ liệu từ API sau khi lưu nháp, don't overwrite current user view
          try {
            const freshRes = await fetch(`${API_BASE_URL}/api/reports/submissions/${taskId}`, {
              headers: { "Authorization": `Bearer ${token}` }
            });
            if (freshRes.ok) {
              const data = await freshRes.json();
              if (data.submission) setSubmission(data.submission);
            }
          } catch (e) {
            console.error("Lỗi refresh dữ liệu", e);
          }
        }
      } else {
        const err = await res.json();
        showToast("error", err.error || "Có lỗi xảy ra");
      }
    } catch (error) {
      showToast("error", "Lỗi kết nối máy chủ");
    }
  };

  const completed = fields.filter((f) => f.value !== "").length;
  const total = fields.length;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  const handleValueChange = useCallback((id: number, val: string) => {
    setFields((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        let validationState: FieldValue["validationState"] = "idle";
        let validationMsg = "";
        if (val !== "") {
          const num = parseFloat(val);
          if (isNaN(num) || num < 0) {
            validationState = "error";
            validationMsg = "Giá trị không hợp lệ.";
          } else if (num > 50000) {
            validationState = "warning";
            validationMsg = "Giá trị cao hơn thông thường, vui lòng kiểm tra lại.";
          } else {
            validationState = "valid";
            validationMsg = "Giá trị hợp lệ.";
          }
        }
        return { ...f, value: val, validationState, validationMsg, lastEditedBy: "Tôi", lastEditedAt: "Vừa xong" };
      })
    );
    // simulate autosave
    setTimeout(() => setAutoSaveTime(new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })), 800);
  }, []);

  const handleFocus = useCallback((id: number, e: React.FocusEvent<HTMLInputElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setToolbarPos({ x: rect.left, y: rect.top });
    setToolbarFieldId(id);

    if (quickFillMode && quickFillValue !== "") {
      handleValueChange(id, quickFillValue);
    }
  }, [quickFillMode, quickFillValue, handleValueChange]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("[data-toolbar]") && !target.closest("[data-field-input]")) {
        setToolbarPos(null);
        setToolbarFieldId(null);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const currentField = fields.find((f) => f.id === toolbarFieldId);

  const handleHighlight = () => {
    if (!toolbarFieldId) return;
    setFields((prev) => prev.map((f) => f.id === toolbarFieldId ? { ...f, highlighted: !f.highlighted } : f));
  };

  const handleQuickFill = () => {
    if (!toolbarFieldId) return;
    const val = fields.find((f) => f.id === toolbarFieldId)?.value || "";
    if (val) {
      setQuickFillValue(val);
      setQuickFillMode(true);
    } else {
      setQuickFillMode(false);
      setQuickFillValue("");
    }
  };

  const handleComment = () => {
    if (!toolbarFieldId) return;
    const f = fields.find((f) => f.id === toolbarFieldId);
    setCommentDraft(f?.comment || "");
    setCommentFieldId(toolbarFieldId);
  };

  const saveComment = () => {
    if (!commentFieldId) return;
    setFields((prev) => prev.map((f) => f.id === commentFieldId ? { ...f, comment: commentDraft } : f));
    setCommentFieldId(null);
    setCommentDraft("");
  };

  const filteredFields = fields
    .filter((f) => {
      if (search) return f.name.toLowerCase().includes(search.toLowerCase());
      return true;
    })
    .filter((f) => {
      if (filterTab === "completed") return f.value !== "";
      if (filterTab === "incomplete") return f.value === "";
      if (filterTab === "flagged") return f.flagged;
      return true;
    });

  const toggleFlag = (id: number) => {
    setFields((prev) => prev.map((f) => f.id === id ? { ...f, flagged: !f.flagged } : f));
  };

  return (
    <div className="min-h-screen" style={{ background: "#F7F9FC", paddingBottom: "88px" }}>
      {/* Page Header */}
      <div
        className="sticky top-16 z-30 bg-white px-6 py-4"
        style={{ borderBottom: "1px solid #E5E7EB", boxShadow: "0 1px 8px rgba(0,0,0,0.04)" }}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <button
              onClick={() => onNavigate("tasks")}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium mt-0.5"
              style={{ background: "#F3F4F6", color: "#374151", border: "none", cursor: "pointer", fontFamily: "inherit" }}
            >
              <ChevronLeft size={15} />
              Quay lại
            </button>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded-lg text-xs font-medium" style={{ background: "#F3F4F6", color: "#374151" }}>Xã hội</span>
                <span className="px-2 py-0.5 rounded-lg text-xs font-medium" style={{ background: "#FDF2F8", color: "#BE185D" }}>Đang thực hiện</span>
              </div>
              <h1 style={{ color: "#111827", fontWeight: 700, fontSize: "20px" }}>Thống kê hộ nghèo Q2/2026</h1>
              <div className="flex items-center gap-4 mt-1">
                {[
                  { icon: Calendar, text: "Ngày giao: 01/07/2026" },
                  { icon: AlarmClock, text: "Hạn chót: 15/07/2026" },
                  { icon: Tag, text: "Kỳ báo cáo: Q2/2026" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-1" style={{ color: "#9CA3AF", fontSize: "12px" }}>
                    <Icon size={11} />
                    <span>{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Auto-save */}
          <div className="flex items-center gap-2 mt-1">
            <Cloud size={14} style={{ color: "#10B981" }} />
            <span style={{ color: "#6B7280", fontSize: "12px" }}>Đã lưu lúc {autoSaveTime}</span>
          </div>
        </div>

        {/* Progress */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-1.5">
            <span style={{ color: "#374151", fontSize: "13px", fontWeight: 500 }}>
              Tiến độ điền: {completed}/{total} trường
            </span>
            <span style={{ color: "#BE185D", fontSize: "13px", fontWeight: 700 }}>{progress}%</span>
          </div>
          <div className="h-2 rounded-full" style={{ background: "#E5E7EB" }}>
            <div
              className="h-2 rounded-full transition-all duration-500"
              style={{ width: `${progress}%`, background: "linear-gradient(90deg, #BE185D, #EC4899)" }}
            />
          </div>
        </div>
      </div>

      <div className="px-6 py-5 space-y-5">
        {/* Search + Filter */}
        <div
          className="bg-white rounded-2xl p-3 flex items-center gap-3"
          style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
        >
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#9CA3AF" }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm trường dữ liệu..."
              className="w-full pl-9 pr-4 py-2 rounded-xl text-sm outline-none"
              style={{ background: "#F3F4F6", border: "1.5px solid transparent", color: "#374151" }}
              onFocus={(e) => { (e.target as HTMLInputElement).style.border = "1.5px solid #EC4899"; (e.target as HTMLInputElement).style.background = "#fff"; }}
              onBlur={(e) => { (e.target as HTMLInputElement).style.border = "1.5px solid transparent"; (e.target as HTMLInputElement).style.background = "#F3F4F6"; }}
            />
          </div>
          <div className="flex items-center gap-1">
            {([
              { key: "all", label: "Tất cả" },
              { key: "completed", label: "Đã điền" },
              { key: "incomplete", label: "Chưa điền" },
              { key: "flagged", label: "Đã đánh dấu" },
            ] as { key: FilterTab; label: string }[]).map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilterTab(key)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                style={{
                  background: filterTab === key ? "linear-gradient(135deg, #BE185D, #EC4899)" : "#F3F4F6",
                  color: filterTab === key ? "white" : "#6B7280",
                  border: "none", cursor: "pointer", fontFamily: "inherit",
                }}
              >
                {label}
              </button>
            ))}
          </div>
          {quickFillMode && (
            <div
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
              style={{ background: "#FDF2F8", border: "1px solid #F9A8D4" }}
            >
              <CopyCheck size={13} style={{ color: "#BE185D" }} />
              <span style={{ color: "#BE185D", fontSize: "12px", fontWeight: 500 }}>
                Điền nhanh: {quickFillValue}
              </span>
              <button
                onClick={() => { setQuickFillMode(false); setQuickFillValue(""); }}
                style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}
              >
                <X size={12} style={{ color: "#BE185D" }} />
              </button>
            </div>
          )}
        </div>

        {/* Task Attachments */}
        {taskAttachments.length > 0 && (
          <div className="bg-white rounded-2xl p-5 mb-5" style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}>
            <h3 className="font-semibold mb-3 flex items-center gap-2" style={{ color: "#111827" }}>
              <FileText size={18} style={{ color: "#BE185D" }} />
              Tài liệu Hướng dẫn từ Xã
            </h3>
            <div className="flex flex-col gap-2">
              {taskAttachments.map((file) => (
                <a
                  key={file.id}
                  href={`/${file.storageKey}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:bg-gray-50"
                  style={{ background: "#F9FAFB", border: "1px solid #E5E7EB", textDecoration: "none" }}
                >
                  <FileText size={18} style={{ color: "#3B82F6" }} />
                  <div>
                    <div style={{ color: "#374151", fontSize: "14px", fontWeight: 500 }}>{file.fileName}</div>
                    <div style={{ color: "#9CA3AF", fontSize: "12px" }}>{(file.fileSize / 1024).toFixed(1)} KB</div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Field Cards */}
        <div className="space-y-3">
          {filteredFields.map((field) => {
            const isDone = field.value !== "";
            const vs = field.validationState;
            return (
              <div
                key={field.id}
                className="bg-white rounded-2xl p-5 transition-all duration-200"
                style={{
                  boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
                  border: field.highlighted
                    ? "2px solid #FDE047"
                    : isDone
                    ? "1.5px solid #D1FAE5"
                    : field.required
                    ? "1.5px solid #F3F4F6"
                    : "1px solid #F3F4F6",
                  background: field.highlighted ? "#FFFEF0" : "white",
                }}
              >
                <div className="flex items-start gap-4">
                  {/* Status indicator */}
                  <div className="flex-shrink-0 mt-0.5">
                    {isDone ? (
                      <CheckCircle2 size={20} style={{ color: "#10B981" }} />
                    ) : field.required ? (
                      <div className="w-5 h-5 rounded-full border-2" style={{ borderColor: "#E5E7EB" }} />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2" style={{ borderColor: "#E5E7EB", borderStyle: "dashed" }} />
                    )}
                  </div>

                  {/* Field content */}
                  <div style={{ flex: 1 }}>
                    <div className="flex items-center gap-2 mb-3">
                      <span style={{ color: "#111827", fontSize: "14px", fontWeight: 600 }}>{field.name}</span>
                      {field.required && (
                        <span style={{ color: "#EC4899", fontSize: "11px", fontWeight: 500, background: "#FDF2F8", borderRadius: 6, padding: "1px 7px" }}>
                          Bắt buộc
                        </span>
                      )}
                      {field.comment && (
                        <div style={{ position: "relative", display: "inline-block" }}>
                          <MessageSquare size={13} style={{ color: "#9CA3AF" }} />
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      <div style={{ position: "relative", flex: 1, maxWidth: 200 }}>
                        <input
                          data-field-input
                          type="number"
                          value={field.value}
                          onChange={(e) => handleValueChange(field.id, e.target.value)}
                          onFocus={(e) => handleFocus(field.id, e)}
                          placeholder="Nhập số..."
                          className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
                          style={{
                            border: `1.5px solid ${vs === "error" ? "#EF4444" : vs === "warning" ? "#F59E0B" : vs === "valid" ? "#10B981" : "#E5E7EB"}`,
                            color: "#374151",
                            background: field.highlighted ? "#FFFEF0" : "white",
                          }}
                        />
                      </div>
                      <span style={{ color: "#9CA3AF", fontSize: "13px" }}>{field.unit}</span>

                      <button
                        onClick={() => toggleFlag(field.id)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ background: field.flagged ? "#FEF9C3" : "#F3F4F6", border: "none", cursor: "pointer" }}
                        title={field.flagged ? "Bỏ đánh dấu" : "Đánh dấu để xem lại"}
                      >
                        <Flag size={13} style={{ color: field.flagged ? "#CA8A04" : "#9CA3AF" }} fill={field.flagged ? "#CA8A04" : "none"} />
                      </button>
                    </div>

                    {/* Validation message */}
                    {vs !== "idle" && (
                      <div className="flex items-center gap-1.5 mt-2">
                        {vs === "valid" && <CheckCircle2 size={12} style={{ color: "#10B981" }} />}
                        {vs === "warning" && <AlertCircle size={12} style={{ color: "#F59E0B" }} />}
                        {vs === "error" && <AlertCircle size={12} style={{ color: "#EF4444" }} />}
                        <span style={{
                          fontSize: "12px",
                          color: vs === "valid" ? "#059669" : vs === "warning" ? "#B45309" : "#DC2626",
                        }}>
                          {field.validationMsg}
                        </span>
                      </div>
                    )}

                    {/* Comment display */}
                    {field.comment && (
                      <div className="mt-2 flex items-start gap-2 px-3 py-2 rounded-lg" style={{ background: "#F9FAFB" }}>
                        <MessageSquare size={12} style={{ color: "#9CA3AF", flexShrink: 0, marginTop: 1 }} />
                        <span style={{ color: "#6B7280", fontSize: "12px" }}>{field.comment}</span>
                      </div>
                    )}
                  </div>

                  {/* Edit history */}
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ color: "#9CA3AF", fontSize: "11px" }}>{field.lastEditedAt}</div>
                    <div style={{ color: "#9CA3AF", fontSize: "11px" }}>{field.lastEditedBy}</div>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredFields.length === 0 && (
            <div className="bg-white rounded-2xl p-10 text-center" style={{ border: "1px solid #F3F4F6" }}>
              <span style={{ color: "#9CA3AF", fontSize: "14px" }}>Không tìm thấy trường nào phù hợp.</span>
            </div>
          )}
        </div>

        {/* Supporting Documents */}
        <div
          className="bg-white rounded-2xl p-5"
          style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
        >
          <h3 className="font-semibold mb-4" style={{ color: "#111827" }}>
            Tài liệu Đính kèm
          </h3>
          <div
            className="border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all"
            style={{ borderColor: "#D1D5DB" }}
            onClick={() => fileRef.current?.click()}
            onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.borderColor = "#BE185D")}
            onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.borderColor = "#D1D5DB")}
          >
            <Upload size={24} style={{ color: "#9CA3AF", margin: "0 auto 8px" }} />
            <div style={{ color: "#374151", fontSize: "13px", fontWeight: 500 }}>Tải ảnh, PDF, hoặc Word lên</div>
            <div style={{ color: "#9CA3AF", fontSize: "12px" }}>Chứng minh, biên bản, ảnh thực địa...</div>
          </div>
          <input
            ref={fileRef}
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.xls,.xlsx"
            className="hidden"
            onChange={async (e) => {
              const files = Array.from(e.target.files || []);
              if (files.length === 0) return;
              
              const token = localStorage.getItem("access_token");
              const newUploaded: { id: string, name: string }[] = [];
              
              for (const file of files) {
                const formData = new FormData();
                formData.append("file", file);
                
                try {
                  const res = await fetch(`${API_BASE_URL}/api/reports/submissions/${taskId}/attachments`, {
                    method: 'POST',
                    headers: { "Authorization": `Bearer ${token}` },
                    body: formData
                  });
                  const data = await res.json();
                  if (res.ok && data.success) {
                    newUploaded.push({ id: data.data.id, name: data.data.fileName });
                    showToast("success", "Tải file đính kèm thành công");
                  } else {
                    showToast("error", data.error || `Lỗi khi tải lên ${file.name}`);
                  }
                } catch (err) {
                  console.error(err);
                  showToast("error", `Lỗi kết nối khi tải lên ${file.name}`);
                }
              }
              
              if (newUploaded.length > 0) {
                setUploadedFiles((prev) => [...prev, ...newUploaded]);
              }
              if (fileRef.current) fileRef.current.value = '';
            }}
          />
          {uploadedFiles.length > 0 && (
            <div className="mt-3 space-y-2">
              {uploadedFiles.map((file, i) => (
                <div
                  key={file.id || i}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl"
                  style={{ background: "#F9FAFB", border: "1px solid #E5E7EB" }}
                >
                  {file.name.endsWith(".pdf") ? (
                    <FileText size={16} style={{ color: "#EF4444" }} />
                  ) : (
                    <FileImage size={16} style={{ color: "#3B82F6" }} />
                  )}
                  <span style={{ flex: 1, color: "#374151", fontSize: "13px" }}>{file.name}</span>
                  <button
                    onClick={async () => {
                      if (!file.id) return;
                      const token = localStorage.getItem("access_token");
                      try {
                        const res = await fetch(`${API_BASE_URL}/api/reports/submissions/${taskId}/attachments/${file.id}`, {
                          method: 'DELETE',
                          headers: { "Authorization": `Bearer ${token}` }
                        });
                        if (res.ok) {
                          setUploadedFiles((prev) => prev.filter((f) => f.id !== file.id));
                          showToast("success", "Xóa file thành công");
                        } else {
                          const err = await res.json();
                          showToast("error", `Lỗi khi xóa file: ${err.error}`);
                        }
                      } catch (err) {
                        console.error(err);
                        showToast("error", "Lỗi kết nối khi xóa file");
                      }
                    }}
                    style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}
                  >
                    <X size={14} style={{ color: "#9CA3AF" }} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notes */}
        <div
          className="bg-white rounded-2xl p-5"
          style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
        >
          <h3 className="font-semibold mb-3" style={{ color: "#111827" }}>Ghi chú bổ sung</h3>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            placeholder="Ghi chú thêm về tình hình thực tế, hoặc giải thích số liệu bất thường..."
            className="w-full px-4 py-3 rounded-xl text-sm outline-none resize-none"
            style={{ border: "1.5px solid #E5E7EB", color: "#374151" }}
            onFocus={(e) => ((e.target as HTMLTextAreaElement).style.border = "1.5px solid #BE185D")}
            onBlur={(e) => ((e.target as HTMLTextAreaElement).style.border = "1.5px solid #E5E7EB")}
          />
        </div>
      </div>

      {/* Floating Toolbar */}
      <FloatingToolbar
        position={toolbarPos}
        onHighlight={handleHighlight}
        onQuickFill={handleQuickFill}
        onComment={handleComment}
        isHighlighted={currentField?.highlighted || false}
        isQuickFillMode={quickFillMode && toolbarFieldId === toolbarFieldId}
      />

      {/* Comment Modal */}
      {commentFieldId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: "rgba(0,0,0,0.35)", backdropFilter: "blur(4px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setCommentFieldId(null); }}
        >
          <div className="bg-white rounded-2xl p-6 w-80" style={{ boxShadow: "0 16px 48px rgba(0,0,0,0.15)" }}>
            <h3 className="font-semibold mb-3" style={{ color: "#111827" }}>
              Ghi chú cho trường: {fields.find((f) => f.id === commentFieldId)?.name}
            </h3>
            <textarea
              value={commentDraft}
              onChange={(e) => setCommentDraft(e.target.value)}
              autoFocus
              rows={3}
              placeholder="Nhập ghi chú..."
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none mb-3"
              style={{ border: "1.5px solid #E5E7EB", color: "#374151" }}
              onFocus={(e) => ((e.target as HTMLTextAreaElement).style.border = "1.5px solid #BE185D")}
              onBlur={(e) => ((e.target as HTMLTextAreaElement).style.border = "1.5px solid #E5E7EB")}
            />
            <div className="flex gap-2">
              <button
                onClick={() => setCommentFieldId(null)}
                className="flex-1 py-2 rounded-xl text-sm font-medium"
                style={{ background: "#F3F4F6", color: "#374151", border: "none", cursor: "pointer", fontFamily: "inherit" }}
              >
                Hủy
              </button>
              <button
                onClick={saveComment}
                className="flex-1 py-2 rounded-xl text-sm font-semibold text-white"
                style={{ background: "linear-gradient(135deg, #BE185D, #EC4899)", border: "none", cursor: "pointer", fontFamily: "inherit" }}
              >
                Lưu ghi chú
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Bottom Bar */}
      <div
        className="fixed bottom-0 left-0 right-0 z-40"
        style={{ marginLeft: "256px", background: "white", borderTop: "1px solid #E5E7EB", boxShadow: "0 -4px 16px rgba(0,0,0,0.08)" }}
      >
        <div className="px-6 py-3 flex items-center justify-between">
          <div className="flex flex-col">
            <div className="font-semibold text-lg" style={{ color: "#111827" }}>
              {taskData ? taskData.title : "Điền Dữ liệu Báo cáo"}
            </div>
            <div className="flex items-center gap-3 mt-1 text-sm">
              <span style={{ color: "#6B7280" }}>Hạn chót: {taskData ? new Date(taskData.dueDate).toLocaleDateString("vi-VN") : "15/07/2026"}</span>
              <span style={{ color: "#D1D5DB" }}>•</span>
              <span style={{ color: "#6B7280" }}>{submission?.status === "SUBMITTED" ? "Đã nộp" : "Bản nháp"}</span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs text-gray-500">
                <span>{completed} / {total} trường</span>
                <span>{progress}%</span>
              </div>
              <div className="w-32 h-1.5 rounded-full" style={{ background: "#E5E7EB" }}>
                <div
                  className="h-1.5 rounded-full transition-all"
                  style={{ width: `${progress}%`, background: "linear-gradient(90deg, #BE185D, #EC4899)" }}
                />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button 
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-colors" 
                style={{ background: "#F3F4F6", color: "#374151" }}
                onClick={() => saveSubmission(false)}
              >
                <Save size={16} />
                Lưu nháp
              </button>
              <button 
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-all shadow-md"
                style={{ background: "linear-gradient(135deg, #BE185D, #EC4899)" }}
                onClick={() => saveSubmission(true)}
              >
                <Send size={16} />
                Nộp báo cáo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
