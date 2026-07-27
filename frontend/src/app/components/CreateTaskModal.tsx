import { useState, useEffect, useRef } from "react";
import { X, Calendar, Users, Bell, ChevronDown, Plus, Trash2, GripVertical, Type, Hash, CalendarDays, ListChecks, ToggleLeft, Upload, Info, File as FileIcon } from "lucide-react";

interface CreateTaskModalProps {
  taskToEdit?: any;
  onSuccess?: () => void;
  onClose: () => void;
}

type FieldType = "text" | "number" | "date" | "select" | "boolean";

interface DataField {
  id: string;
  name: string;
  type: FieldType;
  required: boolean;
}

const fieldTypeConfig: Record<FieldType, { label: string; icon: React.ComponentType<any> }> = {
  text:    { label: "Văn bản",   icon: Type },
  number:  { label: "Số",        icon: Hash },
  date:    { label: "Ngày tháng", icon: CalendarDays },
  select:  { label: "Lựa chọn", icon: ListChecks },
  boolean: { label: "Có / Không", icon: ToggleLeft },
};

const defaultFields: DataField[] = [
  { id: "f1", name: "Tổng dân số",  type: "number",  required: true  },
  { id: "f2", name: "Nam",           type: "number",  required: true  },
  { id: "f3", name: "Nữ",           type: "number",  required: true  },
  { id: "f4", name: "Hộ nghèo",     type: "number",  required: false },
];

export function CreateTaskModal({ taskToEdit, onSuccess, onClose }: CreateTaskModalProps) {
  const [selectedHamletIds, setSelectedHamletIds] = useState<string[]>(taskToEdit?.assignedHamlets?.map((h: any) => h.id) || []);
  const [availableHamlets, setAvailableHamlets] = useState<{id: string, name: string, code: string}[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeFieldId, setActiveFieldId] = useState<string | null>(null);

  useEffect(() => {
    const fetchHamlets = async () => {
      try {
        const token = localStorage.getItem("access_token");
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/report-tasks/hamlets`, {
          headers: { "Authorization": `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setAvailableHamlets(data);
        }
      } catch (err) {
        console.error("Lỗi lấy danh sách thôn", err);
      }
    };
    fetchHamlets();
  }, []);

  // Form Data
  const [title, setTitle] = useState(taskToEdit?.title || "");
  const [description, setDescription] = useState(() => {
    if (!taskToEdit?.description) return "";
    try {
      const parsed = JSON.parse(taskToEdit.description);
      return parsed.text || "";
    } catch {
      return taskToEdit.description;
    }
  });
  const [fields, setFields] = useState<DataField[]>(() => {
    if (!taskToEdit?.description) return defaultFields;
    try {
      const parsed = JSON.parse(taskToEdit.description);
      if (parsed.fields && Array.isArray(parsed.fields)) {
        return parsed.fields;
      }
    } catch {}
    return defaultFields;
  });
  const [dueDate, setDueDate] = useState(taskToEdit?.dueDate ? new Date(taskToEdit.dueDate).toISOString().split('T')[0] : "");
  const [status, setStatus] = useState(taskToEdit?.status || "DRAFT");
  const [errorMsg, setErrorMsg] = useState("");

  const toggleHamlet = (id: string) => {
    setSelectedHamletIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const addField = () => {
    const id = `f${Date.now()}`;
    setFields((prev) => [...prev, { id, name: "", type: "text", required: false }]);
    setActiveFieldId(id);
  };

  const removeField = (id: string) => {
    setFields((prev) => prev.filter((f) => f.id !== id));
  };

  const updateField = (id: string, patch: Partial<DataField>) => {
    setFields((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  };

  const handleSubmit = async () => {
    setErrorMsg("");
    if (!title.trim()) {
      setErrorMsg("Tiêu đề không được để trống");
      return;
    }
    if (!dueDate) {
      setErrorMsg("Hạn nộp là bắt buộc");
      return;
    }
    
    // Convert current time to a date without time to compare accurately
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(dueDate);
    
    if (selectedDate < today) {
      setErrorMsg("Hạn nộp phải lớn hơn hoặc bằng thời điểm hiện tại");
      return;
    }

    const payload = {
      title,
      description: JSON.stringify({ text: description, fields }),
      dueDate,
      status,
      assignedHamletIds: selectedHamletIds
    };

    const token = localStorage.getItem("access_token");
    const url = taskToEdit ? `${import.meta.env.VITE_API_BASE_URL}/api/report-tasks/${taskToEdit.id}` : `${import.meta.env.VITE_API_BASE_URL}/api/report-tasks`;
    const method = taskToEdit ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        const taskId = taskToEdit ? taskToEdit.id : data.id;

        if (selectedFile) {
          setIsUploading(true);
          const formData = new FormData();
          formData.append("file", selectedFile);
          
          const uploadRes = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/report-tasks/${taskId}/attachments`, {
            method: "POST",
            headers: { "Authorization": `Bearer ${token}` },
            body: formData
          });
          
          if (!uploadRes.ok) {
            setErrorMsg("Lưu nhiệm vụ thành công nhưng có lỗi khi tải lên tài liệu.");
            setIsUploading(false);
            return;
          }
        }
        setIsUploading(false);
        if (onSuccess) onSuccess();
      } else {
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.indexOf("application/json") !== -1) {
          const data = await res.json();
          setErrorMsg(data.error || "Có lỗi xảy ra");
        } else {
          const text = await res.text();
          setErrorMsg(`Lỗi máy chủ (${res.status}): ${text.substring(0, 50)}`);
        }
      }
    } catch (error: any) {
      setErrorMsg(error.message || "Lỗi kết nối đến máy chủ");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white"
        style={{ boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}
      >
        <div
          className="flex items-center justify-between px-6 py-4 sticky top-0 bg-white"
          style={{ borderBottom: "1px solid #E5E7EB", borderRadius: "16px 16px 0 0", zIndex: 1 }}
        >
          <div>
            <h2 style={{ color: "#111827", fontWeight: 700 }}>
              {taskToEdit ? "Cập nhật Nhiệm vụ" : "Tạo Nhiệm vụ Mới"}
            </h2>
            <p style={{ color: "#9CA3AF", fontSize: "13px" }}>Phân công nhiệm vụ cho các thôn</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ background: "#F3F4F6" }}
          >
            <X size={16} style={{ color: "#6B7280" }} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          {errorMsg && (
            <div className="p-3 mb-4 rounded-xl text-sm" style={{ background: "#FEF2F2", color: "#EF4444", border: "1px solid #FCA5A5" }}>
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: "#374151" }}>
              Tiêu đề <span style={{ color: "#EF4444" }}>*</span>
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Thống kê dân số tháng 7/2026"
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
              style={{ border: "1.5px solid #E5E7EB", color: "#374151" }}
              onFocus={(e) => ((e.target as HTMLInputElement).style.border = "1.5px solid #BE185D")}
              onBlur={(e) => ((e.target as HTMLInputElement).style.border = "1.5px solid #E5E7EB")}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: "#374151" }}>
              Mô tả
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Mô tả chi tiết về nhiệm vụ..."
              className="w-full px-4 py-2.5 rounded-xl text-sm outline-none resize-none"
              style={{ border: "1.5px solid #E5E7EB", color: "#374151" }}
              onFocus={(e) => ((e.target as HTMLTextAreaElement).style.border = "1.5px solid #BE185D")}
              onBlur={(e) => ((e.target as HTMLTextAreaElement).style.border = "1.5px solid #E5E7EB")}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "#374151" }}>
                Trạng thái <span style={{ color: "#EF4444" }}>*</span>
              </label>
              <div className="relative">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl text-sm outline-none appearance-none"
                  style={{ border: "1.5px solid #E5E7EB", color: "#374151", background: "white" }}
                >
                  <option value="DRAFT">Bản nháp</option>
                  <option value="IN_PROGRESS">Đang thực hiện</option>
                  <option value="COMPLETED">Hoàn thành</option>
                  <option value="CANCELLED">Hủy bỏ</option>
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: "#9CA3AF", pointerEvents: "none" }} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "#374151" }}>
                <div className="flex items-center gap-1.5">
                  <Calendar size={14} />Hạn nộp <span style={{ color: "#EF4444" }}>*</span>
                </div>
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-sm outline-none"
                style={{ border: "1.5px solid #E5E7EB", color: "#374151" }}
                onFocus={(e) => ((e.target as HTMLInputElement).style.border = "1.5px solid #BE185D")}
                onBlur={(e) => ((e.target as HTMLInputElement).style.border = "1.5px solid #E5E7EB")}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium" style={{ color: "#374151" }}>
                Định nghĩa Trường Dữ liệu
              </label>
              <button
                onClick={addField}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
                style={{ background: "#F3F4F6", color: "#374151" }}
              >
                <Plus size={14} /> Thêm trường
              </button>
            </div>

            <div
              style={{
                border: "1.5px solid #E5E7EB",
                borderRadius: 14,
                overflow: "hidden",
              }}
            >
              <div
                className="grid items-center px-3 py-2"
                style={{
                  gridTemplateColumns: "20px 1fr 140px 72px 32px",
                  gap: 8,
                  background: "#F9FAFB",
                  borderBottom: "1px solid #E5E7EB",
                }}
              >
                <div />
                <span style={{ color: "#9CA3AF", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Tên trường
                </span>
                <span style={{ color: "#9CA3AF", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Loại dữ liệu
                </span>
                <span style={{ color: "#9CA3AF", fontSize: "11px", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", textAlign: "center" }}>
                  Bắt buộc
                </span>
                <div />
              </div>

              {fields.map((field, idx) => {
                const TypeIcon = fieldTypeConfig[field.type].icon;
                const isActive = activeFieldId === field.id;
                return (
                  <div
                    key={field.id}
                    className="grid items-center px-3 py-2.5"
                    style={{
                      gridTemplateColumns: "20px 1fr 140px 72px 32px",
                      gap: 8,
                      borderBottom: idx < fields.length - 1 ? "1px solid #F3F4F6" : "none",
                      background: isActive ? "#FAFAFA" : "white",
                      transition: "background 0.15s",
                    }}
                  >
                    <GripVertical size={14} style={{ color: "#D1D5DB", cursor: "grab", flexShrink: 0 }} />
                    <input
                      value={field.name}
                      onChange={(e) => updateField(field.id, { name: e.target.value })}
                      onFocus={() => setActiveFieldId(field.id)}
                      placeholder="Tên trường..."
                      className="w-full text-sm outline-none bg-transparent"
                      style={{ color: "#374151" }}
                    />
                    <div className="relative">
                      <select
                        value={field.type}
                        onChange={(e) => updateField(field.id, { type: e.target.value as FieldType })}
                        onFocus={() => setActiveFieldId(field.id)}
                        className="w-full text-xs outline-none appearance-none pl-7 pr-2 py-1.5 rounded-lg cursor-pointer"
                        style={{
                          border: "1px solid #E5E7EB",
                          color: "#374151",
                          background: "white",
                        }}
                      >
                        {(Object.entries(fieldTypeConfig) as [FieldType, typeof fieldTypeConfig[FieldType]][]).map(([key, cfg]) => (
                          <option key={key} value={key}>{cfg.label}</option>
                        ))}
                      </select>
                      <TypeIcon size={12} style={{ color: "#9CA3AF", position: "absolute", left: 8, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
                    </div>
                    <div style={{ display: "flex", justifyContent: "center" }}>
                      <button
                        onClick={() => updateField(field.id, { required: !field.required })}
                        style={{
                          width: 36, height: 20, borderRadius: 10,
                          background: field.required ? "#BE185D" : "#E5E7EB",
                          border: "none", cursor: "pointer",
                          position: "relative", transition: "background 0.2s",
                          flexShrink: 0,
                        }}
                      >
                        <div style={{
                          width: 14, height: 14, borderRadius: "50%", background: "white",
                          position: "absolute", top: 3,
                          left: field.required ? 19 : 3,
                          transition: "left 0.2s",
                          boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                        }} />
                      </button>
                    </div>
                    <button
                      onClick={() => removeField(field.id)}
                      style={{
                        width: 26, height: 26, borderRadius: 7,
                        background: "transparent", border: "none", cursor: "pointer",
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}
                      onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.background = "#FEF2F2")}
                      onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.background = "transparent")}
                    >
                      <Trash2 size={13} style={{ color: "#EF4444" }} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: "#374151" }}>
              Tài liệu Hướng dẫn
            </label>
            <input 
              type="file" 
              className="hidden" 
              ref={fileInputRef} 
              accept=".pdf,.doc,.docx,.xls,.xlsx,image/*"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  setSelectedFile(e.target.files[0]);
                }
              }}
            />
            {taskToEdit?.attachments?.length > 0 && !selectedFile && (
              <div className="mb-3 text-sm" style={{ color: "#059669" }}>
                Đã có {taskToEdit.attachments.length} tài liệu đính kèm.
              </div>
            )}
            {!selectedFile ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed rounded-xl px-4 py-4 flex items-center gap-3 cursor-pointer transition-all hover:bg-gray-50"
                style={{ borderColor: "#D1D5DB" }}
              >
                <Upload size={18} style={{ color: "#9CA3AF", flexShrink: 0 }} />
                <div>
                  <div style={{ color: "#374151", fontSize: "13px", fontWeight: 500 }}>Nhấn để tải lên tài liệu</div>
                  <div style={{ color: "#9CA3AF", fontSize: "12px" }}>Hỗ trợ PDF, Word, Excel, Image</div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between p-3 rounded-xl border" style={{ borderColor: "#E5E7EB", background: "#F9FAFB" }}>
                <div className="flex items-center gap-3">
                  <FileIcon size={18} style={{ color: "#BE185D" }} />
                  <div>
                    <div style={{ color: "#111827", fontSize: "13px", fontWeight: 500 }}>{selectedFile.name}</div>
                    <div style={{ color: "#6B7280", fontSize: "12px" }}>{(selectedFile.size / 1024).toFixed(1)} KB</div>
                  </div>
                </div>
                <button onClick={() => setSelectedFile(null)} className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors">
                  <X size={16} style={{ color: "#6B7280" }} />
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2" style={{ color: "#374151" }}>
              <div className="flex items-center gap-1.5">
                <Users size={14} />
                Phân công Thôn (Chọn các thôn thực hiện)
              </div>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {availableHamlets.length === 0 ? (
                <div className="col-span-2 text-sm text-gray-500 py-2">Đang tải danh sách thôn...</div>
              ) : (
                availableHamlets.map((h) => (
                  <label
                    key={h.id}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl cursor-pointer transition-all hover:bg-gray-50"
                    style={{
                      background: selectedHamletIds.includes(h.id) ? "#FDF2F8" : "#F9FAFB",
                      border: `1.5px solid ${selectedHamletIds.includes(h.id) ? "#BE185D" : "transparent"}`,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedHamletIds.includes(h.id)}
                      onChange={() => toggleHamlet(h.id)}
                      className="rounded cursor-pointer"
                      style={{ accentColor: "#BE185D" }}
                    />
                    <span style={{ color: "#374151", fontSize: "13px" }}>{h.name}</span>
                  </label>
                ))
              )}
            </div>
            <div className="mt-2 text-xs text-gray-500">
              * Nếu không chọn thôn nào, nhiệm vụ sẽ được giao cho toàn bộ thôn trong Xã.
            </div>
          </div>
        </div>

        <div
          className="px-6 py-4 flex items-center justify-end gap-3 sticky bottom-0 bg-white"
          style={{ borderTop: "1px solid #E5E7EB" }}
        >
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-sm font-medium transition-colors"
            style={{ background: "#F3F4F6", color: "#374151" }}
          >
            Hủy
          </button>
          <button
            onClick={handleSubmit}
            disabled={isUploading}
            className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-all"
            style={{ background: "linear-gradient(135deg, #BE185D, #EC4899)", boxShadow: "0 4px 12px rgba(190,24,93,0.3)", opacity: isUploading ? 0.7 : 1 }}
          >
            {isUploading ? "Đang tải lên..." : (taskToEdit ? "Lưu thay đổi" : "Lưu nhiệm vụ")}
          </button>
        </div>
      </div>
    </div>
  );
}
