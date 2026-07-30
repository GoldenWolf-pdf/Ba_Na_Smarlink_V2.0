import React, { useState, useEffect } from "react";
import { 
  ChevronLeft, Search, Download, Printer, FileText, CheckCircle2, 
  AlertCircle, XCircle, Clock, Info, Brain, Edit2, MessageSquare, ShieldCheck
} from "lucide-react";
import { API_BASE_URL } from "@/config/api";
import { Screen } from "@/app/types";

interface DataReviewWorkspaceProps {
  onNavigate: (screen: Screen, params?: any) => void;
  taskId?: string | null;
}

export function DataReviewWorkspace({ onNavigate, taskId }: DataReviewWorkspaceProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  
  // Drawer states
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedHamlet, setSelectedHamlet] = useState<any>(null);
  const [reviewAction, setReviewAction] = useState<"APPROVE" | "REJECT">("APPROVE");
  const [errorType, setErrorType] = useState("Thiếu dữ liệu");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!taskId) return;
    const fetchWorkspace = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("access_token");
        const res = await fetch(`${API_BASE_URL}/api/report-tasks/${taskId}/workspace`, {
          headers: { "Authorization": `Bearer ${token}` }
        });
        if (res.ok) {
          const json = await res.json();
          setData(json);
        }
      } catch (err) {
        console.error("Failed to load workspace data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchWorkspace();
  }, [taskId]);

  const handleReview = async () => {
    if (!selectedHamlet || !selectedHamlet.submissionId) return;
    try {
      setSubmitting(true);
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/api/report-tasks/${taskId}/submissions/${selectedHamlet.submissionId}/review`, {
        method: "POST",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action: reviewAction,
          errorType: reviewAction === 'REJECT' ? errorType : undefined,
          comment: comment
        })
      });
      if (res.ok) {
        // Update local state
        const updatedStatus = reviewAction === 'APPROVE' ? 'VALID' : 'NEEDS_REVISION';
        const newHamlets = data.hamlets.map((h: any) => {
          if (h.hamletId === selectedHamlet.hamletId) {
            return {
              ...h,
              status: updatedStatus,
              history: [
                {
                  id: Date.now(),
                  action: reviewAction === 'APPROVE' ? 'APPROVE' : 'PROPOSE_EDIT',
                  user: "Bạn (Cán bộ Xã)",
                  createdAt: new Date().toISOString(),
                  data: { errorType, comment }
                },
                ...h.history
              ]
            };
          }
          return h;
        });
        setData({ ...data, hamlets: newHamlets });
        setDrawerOpen(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const openDrawer = (hamlet: any, action: "APPROVE" | "REJECT") => {
    setSelectedHamlet(hamlet);
    setReviewAction(action);
    setComment("");
    setDrawerOpen(true);
  };

  if (loading || !data) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600"></div>
      </div>
    );
  }

  const { task, hamlets } = data;
  
  // KPI Stats
  const total = hamlets.length;
  const submitted = hamlets.filter((h: any) => ["SUBMITTED", "VALID", "NEEDS_REVISION"].includes(h.status)).length;
  const approved = hamlets.filter((h: any) => h.status === "VALID").length;
  const needsRevision = hamlets.filter((h: any) => h.status === "NEEDS_REVISION").length;
  const notSubmitted = total - submitted;

  // Filter & Search
  let filteredHamlets = hamlets.filter((h: any) => h.hamletName.toLowerCase().includes(search.toLowerCase()));
  if (filter === "SUBMITTED") filteredHamlets = filteredHamlets.filter((h: any) => ["SUBMITTED", "VALID", "NEEDS_REVISION"].includes(h.status));
  if (filter === "NOT_SUBMITTED") filteredHamlets = filteredHamlets.filter((h: any) => !["SUBMITTED", "VALID", "NEEDS_REVISION"].includes(h.status));
  if (filter === "VALID") filteredHamlets = filteredHamlets.filter((h: any) => h.status === "VALID");
  if (filter === "NEEDS_REVISION") filteredHamlets = filteredHamlets.filter((h: any) => h.status === "NEEDS_REVISION");

  // Determine dynamic columns based on formData
  let columns: any[] = [];
  const sampleHamletWithData = hamlets.find((h: any) => h.formData && h.formData.length > 0);
  if (sampleHamletWithData) {
    columns = sampleHamletWithData.formData.map((f: any) => ({ name: f.name, unit: f.unit }));
  } else {
    // Fallback schema matching initialFields from DataEntryPage
    columns = [
      { name: "Tổng dân số", unit: "người" },
      { name: "Nam", unit: "người" },
      { name: "Nữ", unit: "người" },
      { name: "Hộ nghèo", unit: "hộ" },
      { name: "Trẻ em dưới 6 tuổi", unit: "trẻ" },
      { name: "Người cao tuổi (trên 60)", unit: "người" },
      { name: "Người khuyết tật", unit: "người" },
      { name: "Trẻ em suy dinh dưỡng", unit: "trẻ" },
    ];
  }

  const getStatusBadge = (status: string, aiScore?: number) => {
    if (status === "VALID") return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-700">Đã duyệt</span>;
    if (status === "NEEDS_REVISION") return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-rose-100 text-rose-700">Cần sửa</span>;
    if (status === "SUBMITTED") return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-700">Chờ duyệt</span>;
    return <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-500">Chưa nộp</span>;
  };

  const printTable = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-gray-50 flex flex-col font-sans overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => onNavigate("tasks")}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
            >
              <ChevronLeft size={20} />
            </button>
            <div>
              <h1 className="text-xl font-bold text-gray-900">{task.title}</h1>
              <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                <span className="flex items-center gap-1"><Clock size={14} /> Hạn nộp: {new Date(task.dueDate).toLocaleDateString("vi-VN")}</span>
                <span className="flex items-center gap-1"><FileText size={14} /> {task.status === "COMPLETED" ? "Đã hoàn thành" : "Đang xử lý"}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={printTable} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
              <Printer size={16} /> In
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
              <Download size={16} /> Xuất Excel
            </button>
          </div>
        </div>

        {/* Dashboard Cards */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white border border-gray-100 p-4 rounded-xl shadow-sm">
            <div className="text-sm font-medium text-gray-500 mb-1">Đã nộp</div>
            <div className="text-2xl font-bold text-gray-900">{submitted} <span className="text-sm font-normal text-gray-400">/ {total}</span></div>
          </div>
          <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl shadow-sm">
            <div className="text-sm font-medium text-emerald-600 mb-1">Đã duyệt</div>
            <div className="text-2xl font-bold text-emerald-700">{approved}</div>
          </div>
          <div className="bg-rose-50 border border-rose-100 p-4 rounded-xl shadow-sm">
            <div className="text-sm font-medium text-rose-600 mb-1">Cần chỉnh sửa</div>
            <div className="text-2xl font-bold text-rose-700">{needsRevision}</div>
          </div>
          <div className="bg-gray-50 border border-gray-200 p-4 rounded-xl shadow-sm">
            <div className="text-sm font-medium text-gray-500 mb-1">Chưa nộp</div>
            <div className="text-2xl font-bold text-gray-600">{notSubmitted}</div>
          </div>
        </div>
      </header>

      {/* Toolbar */}
      <div className="px-6 py-3 bg-white border-b border-gray-200 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          {[{ id: "ALL", label: "Tất cả" }, { id: "SUBMITTED", label: "Đã nộp" }, { id: "NOT_SUBMITTED", label: "Chưa nộp" }, { id: "VALID", label: "Đã duyệt" }, { id: "NEEDS_REVISION", label: "Cần chỉnh sửa" }].map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${filter === f.id ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Tìm thôn..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 pr-4 py-1.5 border border-gray-300 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Data Grid */}
      <div className="flex-1 overflow-auto p-6 bg-gray-50">
        <div className="inline-block min-w-full bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto relative print-container">
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead>
                <tr>
                  <th className="sticky top-0 left-0 z-20 bg-gray-100 border-b border-r border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 shadow-[1px_0_0_0_#e5e7eb,0_1px_0_0_#e5e7eb]">
                    Thôn
                  </th>
                  <th className="sticky top-0 z-10 bg-gray-100 border-b border-r border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 shadow-[0_1px_0_0_#e5e7eb]">
                    Trạng thái
                  </th>
                  {columns.map((col, idx) => (
                    <th key={idx} className="sticky top-0 z-10 bg-gray-100 border-b border-r border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 shadow-[0_1px_0_0_#e5e7eb]">
                      {col.name} <span className="text-xs font-normal text-gray-500">({col.unit})</span>
                    </th>
                  ))}
                  <th className="sticky top-0 right-0 z-20 bg-gray-100 border-b border-l border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 text-center shadow-[-1px_0_0_0_#e5e7eb,0_1px_0_0_#e5e7eb]">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredHamlets.map((hamlet: any, idx: number) => {
                  const hasData = hamlet.formData && hamlet.formData.length > 0;
                  const aiScore = hamlet.aiValidation?.score;
                  const hasAiWarning = hamlet.aiValidation?.warningCount > 0 || hamlet.aiValidation?.errorCount > 0;

                  return (
                    <tr key={hamlet.hamletId} className="hover:bg-blue-50/50 group transition-colors">
                      <td className="sticky left-0 z-10 bg-white group-hover:bg-blue-50/50 border-b border-r border-gray-200 px-4 py-3 shadow-[1px_0_0_0_#e5e7eb]">
                        <div className="font-medium text-gray-900">{hamlet.hamletName}</div>
                        {hasData && (
                          <div className="text-[10px] text-gray-500 mt-1 truncate max-w-[120px]">
                            Bởi: {hamlet.submittedBy || 'N/A'}
                          </div>
                        )}
                      </td>
                      <td className="border-b border-r border-gray-200 px-4 py-3 bg-white group-hover:bg-transparent">
                        <div className="flex items-center gap-2">
                          {getStatusBadge(hamlet.status)}
                          {hasAiWarning && (
                            <div className="flex items-center justify-center w-5 h-5 rounded-full bg-red-100 text-red-600" title="AI Cảnh báo bất thường">
                              <AlertCircle size={12} />
                            </div>
                          )}
                        </div>
                      </td>
                      
                      {columns.map((col, cIdx) => {
                        let cellValue = "-";
                        let fieldData = null;
                        if (hasData) {
                          fieldData = hamlet.formData.find((f: any) => f.name === col.name);
                          if (fieldData) cellValue = fieldData.value || "-";
                        }
                        
                        return (
                          <td 
                            key={cIdx} 
                            className="border-b border-r border-gray-200 px-4 py-3 bg-white group-hover:bg-transparent relative group/cell"
                          >
                            <span className="text-gray-900 font-medium">{cellValue}</span>
                            {/* Hover info tooltip */}
                            {fieldData && fieldData.lastEditedBy && fieldData.lastEditedBy !== "—" && (
                              <div className="absolute hidden group-hover/cell:block bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg z-30">
                                <div className="font-semibold">{fieldData.lastEditedBy}</div>
                                <div className="text-gray-300">{fieldData.lastEditedAt}</div>
                                {fieldData.comment && <div className="mt-1 italic text-gray-400">"{fieldData.comment}"</div>}
                                {/* Pointer arrow */}
                                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                              </div>
                            )}
                          </td>
                        );
                      })}
                      
                      <td className="sticky right-0 z-10 bg-white group-hover:bg-blue-50/50 border-b border-l border-gray-200 px-4 py-3 text-center shadow-[-1px_0_0_0_#e5e7eb]">
                        <div className="flex justify-center items-center gap-2">
                          {["SUBMITTED", "VALID", "NEEDS_REVISION"].includes(hamlet.status) ? (
                            <>
                              <button 
                                onClick={() => openDrawer(hamlet, "REJECT")}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                              >
                                <Edit2 size={12} /> Nhận xét
                              </button>
                              <button 
                                onClick={() => openDrawer(hamlet, "APPROVE")}
                                disabled={hamlet.status === "VALID"}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                  hamlet.status === "VALID" ? "bg-gray-100 text-gray-400 cursor-not-allowed" : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                                }`}
                              >
                                <ShieldCheck size={12} /> Duyệt
                              </button>
                            </>
                          ) : (
                            <span className="text-xs text-gray-400 italic">Chưa nộp</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Drawer Overlay */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-gray-900/40 backdrop-blur-sm transition-opacity">
          <div className="w-[450px] bg-white h-full shadow-2xl flex flex-col transform transition-transform animate-slide-in-right">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                {reviewAction === "APPROVE" ? <ShieldCheck className="text-emerald-600" /> : <Edit2 className="text-rose-600" />}
                {reviewAction === "APPROVE" ? "Phê duyệt báo cáo" : "Đề xuất chỉnh sửa"}
              </h2>
              <button onClick={() => setDrawerOpen(false)} className="p-2 hover:bg-gray-200 rounded-full text-gray-500 transition-colors">
                <XCircle size={20} />
              </button>
            </div>
            
            <div className="flex-1 overflow-auto p-6 space-y-6">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                <div className="text-sm text-gray-500 mb-1">Thôn</div>
                <div className="font-semibold text-gray-900">{selectedHamlet?.hamletName}</div>
              </div>

              {reviewAction === "REJECT" && (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Loại lỗi</label>
                    <select 
                      value={errorType}
                      onChange={e => setErrorType(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none"
                    >
                      <option value="Thiếu dữ liệu">Thiếu dữ liệu</option>
                      <option value="Sai số liệu">Sai số liệu</option>
                      <option value="Không hợp lệ">Định dạng không hợp lệ</option>
                      <option value="Khác">Lỗi khác</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Nhận xét chi tiết</label>
                    <textarea 
                      value={comment}
                      onChange={e => setComment(e.target.value)}
                      placeholder="Nhập lý do cần chỉnh sửa..."
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none resize-none"
                    />
                  </div>
                </>
              )}

              {reviewAction === "APPROVE" && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Ghi chú duyệt (Không bắt buộc)</label>
                  <textarea 
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                    placeholder="Nhập lời khen hoặc ghi chú..."
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none resize-none"
                  />
                </div>
              )}

              {/* History Section */}
              <div className="pt-4 border-t border-gray-100">
                <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <MessageSquare size={16} /> Lịch sử Trao đổi
                </h3>
                <div className="space-y-4">
                  {selectedHamlet?.history?.length > 0 ? selectedHamlet.history.map((h: any) => (
                    <div key={h.id} className="flex gap-3">
                      <div className="mt-1">
                        {h.action === "APPROVE" ? (
                          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600"><CheckCircle2 size={16} /></div>
                        ) : h.action === "PROPOSE_EDIT" ? (
                          <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center text-rose-600"><AlertCircle size={16} /></div>
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600"><CheckCircle2 size={16} /></div>
                        )}
                      </div>
                      <div className="flex-1 bg-gray-50 p-3 rounded-xl border border-gray-100">
                        <div className="flex justify-between items-start mb-1">
                          <span className="text-sm font-semibold text-gray-900">{h.user}</span>
                          <span className="text-[10px] text-gray-500">{new Date(h.createdAt).toLocaleString("vi-VN")}</span>
                        </div>
                        {h.data?.errorType && <div className="text-xs font-semibold text-rose-600 mb-1">Lỗi: {h.data.errorType}</div>}
                        <p className="text-sm text-gray-600">{h.data?.comment || "Đã nộp báo cáo."}</p>
                      </div>
                    </div>
                  )) : (
                    <div className="text-sm text-gray-500 italic text-center py-4">Chưa có lịch sử.</div>
                  )}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 bg-white">
              <button 
                onClick={handleReview}
                disabled={submitting || (reviewAction === "REJECT" && !comment.trim())}
                className={`w-full py-3 rounded-xl font-bold text-white shadow-lg transition-transform hover:-translate-y-0.5 flex items-center justify-center gap-2 ${
                  reviewAction === "APPROVE" ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200" : "bg-rose-600 hover:bg-rose-700 shadow-rose-200"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {submitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  reviewAction === "APPROVE" ? "Xác nhận Phê duyệt" : "Gửi Đề xuất"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .animate-slide-in-right {
          animation: slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @media print {
          body * { visibility: hidden; }
          .print-container, .print-container * { visibility: visible; }
          .print-container { position: absolute; left: 0; top: 0; width: 100%; }
        }
      `}</style>
    </div>
  );
}
