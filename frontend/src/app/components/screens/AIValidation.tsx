import { useState, useEffect } from "react";
import {
  CheckCircle, AlertTriangle, XCircle, RefreshCw, Brain,
  FolderOpen, Loader2, FileSpreadsheet, ChevronRight, Sparkles, AlertOctagon
} from "lucide-react";

type Screen =
  | "login" | "dashboard" | "tasks" | "reports" | "progress"
  | "ai-validation" | "analytics" | "data-repository" | "ai-assistant"
  | "notifications" | "administration" | "profile" | "village-dashboard"
  | "ai-command-center" | "ai-chatbot" | "report-details" | "report-generator"
  | "user-management" | "activity-history";

interface AIValidationProps {
  onNavigate: (screen: Screen) => void;
}

const processingSteps = [
  "Khởi tạo tiến trình",
  "Tải dữ liệu báo cáo từ R2",
  "Phân tích cấu trúc dữ liệu",
  "Chạy Rule Engine (10 quy tắc)",
  "Kiểm tra tính nhất quán (Cross-report)",
  "So sánh dữ liệu lịch sử",
  "Phân tích bất thường",
  "Sinh nhận xét tổng hợp (Gemini AI)",
  "Hoàn thành",
];

type Phase = "select" | "processing" | "results";

export function AIValidation({ onNavigate }: AIValidationProps) {
  const [phase, setPhase] = useState<Phase>("select");
  const [tasks, setTasks] = useState<any[]>([]);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [processingStep, setProcessingStep] = useState(0);
  const [processingDone, setProcessingDone] = useState(false);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingTasks, setLoadingTasks] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    setLoadingTasks(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/ai/validation/tasks`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setTasks(data.tasks);
      } else {
        const errorData = await res.json();
        console.error("Lỗi tải tasks:", errorData);
      }
    } catch (err) {
      console.error("Lỗi kết nối:", err);
    } finally {
      setLoadingTasks(false);
    }
  };

  const startValidation = async () => {
    if (!selectedTaskId) return;
    
    setPhase("processing");
    setProcessingStep(0);
    setProcessingDone(false);
    setError(null);

    // Bắt đầu tiến trình API
    try {
      const token = localStorage.getItem('token');
      
      // Fake progress steps while API is running
      let currentStep = 0;
      const progressInterval = setInterval(() => {
        if (currentStep < processingSteps.length - 2) {
          currentStep++;
          setProcessingStep(currentStep);
        }
      }, 1000);

      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/ai/validation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ taskId: selectedTaskId })
      });

      clearInterval(progressInterval);

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Lỗi khi kiểm tra dữ liệu');
      }

      const data = await res.json();
      setValidationResult(data);
      
      setProcessingStep(processingSteps.length - 1);
      setProcessingDone(true);
      
      setTimeout(() => setPhase("results"), 1000);
    } catch (err: any) {
      setError(err.message);
      setPhase("select");
    }
  };

  if (phase === "select") {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl" style={{ color: "#111827", fontWeight: 700 }}>
            Kiểm tra Dữ liệu AI (Task-based)
          </h1>
          <p style={{ color: "#6B7280", fontSize: "14px" }}>
            Chọn một nhiệm vụ để AI tự động kiểm tra tất cả các báo cáo thuộc nhiệm vụ đó.
          </p>
        </div>

        {error && (
          <div style={{ padding: 12, background: "#FEF2F2", color: "#EF4444", borderRadius: 8, fontSize: 14 }}>
            Lỗi: {error}
          </div>
        )}

        {/* Action Cards */}
        <div style={{ background: "white", borderRadius: 20, padding: 24, border: "2px solid #F3F4F6", boxShadow: "0 1px 8px rgba(0,0,0,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: "#F5F3FF", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <FolderOpen size={20} style={{ color: "#7C3AED" }} />
            </div>
            <div>
              <h3 style={{ color: "#111827", fontWeight: 700, fontSize: "16px" }}>Nhiệm vụ khả dụng</h3>
              <p style={{ color: "#6B7280", fontSize: "13px" }}>Các nhiệm vụ có báo cáo đã nộp</p>
            </div>
          </div>

          {loadingTasks ? (
            <div style={{ display: "flex", justifyContent: "center", padding: 20 }}>
              <Loader2 size={24} style={{ animation: "spin 1s linear infinite", color: "#9CA3AF" }} />
            </div>
          ) : tasks.length === 0 ? (
            <div style={{ textAlign: "center", color: "#6B7280", fontSize: 14, padding: 20 }}>
              Không có nhiệm vụ nào cần kiểm tra.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {tasks.map((task) => (
                <button
                  key={task.id}
                  onClick={() => setSelectedTaskId(task.id)}
                  style={{
                    display: "flex", alignItems: "center", gap: 12,
                    padding: "12px 16px", borderRadius: 12,
                    background: selectedTaskId === task.id ? "#FDF2F8" : "#F9FAFB",
                    border: `1.5px solid ${selectedTaskId === task.id ? "#F9A8D4" : "#F3F4F6"}`,
                    cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s",
                    textAlign: "left",
                  }}
                >
                  <FileSpreadsheet size={18} style={{ color: selectedTaskId === task.id ? "#EC4899" : "#10B981", flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ color: "#111827", fontSize: "14px", fontWeight: 600 }}>{task.title}</div>
                    <div style={{ color: "#6B7280", fontSize: "12px", marginTop: 2 }}>
                      {task.submissionCount} báo cáo / {task.totalHamlets} thôn
                    </div>
                  </div>
                  {task.lastValidation && (
                    <div style={{ textAlign: "right" }}>
                      <span style={{ fontSize: "11px", color: "#9CA3AF" }}>Đã kiểm tra trước đây</span>
                      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end", marginTop: 2 }}>
                        <span style={{ fontSize: "10px", padding: "2px 6px", background: "#ECFDF5", color: "#10B981", borderRadius: 4 }}>
                          {task.lastValidation.validCount} hợp lệ
                        </span>
                        {(task.lastValidation.warningCount > 0 || task.lastValidation.errorCount > 0) && (
                           <span style={{ fontSize: "10px", padding: "2px 6px", background: "#FEF2F2", color: "#EF4444", borderRadius: 4 }}>
                             {task.lastValidation.errorCount + task.lastValidation.warningCount} lỗi/cảnh báo
                           </span>
                        )}
                      </div>
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}

          <div style={{ marginTop: 24, display: "flex", justifyContent: "flex-end" }}>
             <button
                disabled={!selectedTaskId}
                onClick={startValidation}
                style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "10px 24px", borderRadius: 12,
                  background: selectedTaskId ? "linear-gradient(135deg, #BE185D, #EC4899)" : "#E5E7EB",
                  color: selectedTaskId ? "white" : "#9CA3AF",
                  border: "none", cursor: selectedTaskId ? "pointer" : "not-allowed",
                  fontWeight: 600, fontSize: "14px",
                  boxShadow: selectedTaskId ? "0 4px 12px rgba(190,24,93,0.3)" : "none",
                  transition: "all 0.2s"
                }}
             >
                <Brain size={16} />
                Bắt đầu Kiểm tra AI
             </button>
          </div>
        </div>

        {/* Info Card */}
        <div style={{
          background: "linear-gradient(135deg, #FDF2F8, #F5F3FF)",
          borderRadius: 16, padding: "16px 20px",
          border: "1px solid #F9A8D4",
          display: "flex", alignItems: "flex-start", gap: 14,
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg, #BE185D, #EC4899)",
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}>
            <Brain size={18} style={{ color: "white" }} />
          </div>
          <div>
            <div style={{ color: "#9D174D", fontWeight: 600, fontSize: "14px", marginBottom: 4 }}>
              AI Kiểm tra tự động
            </div>
            <div style={{ color: "#BE185D", fontSize: "13px", lineHeight: 1.6 }}>
              AI sẽ kiểm tra toàn bộ dữ liệu báo cáo của nhiệm vụ. Nó phân tích tính nhất quán, phát hiện lỗi logic, so sánh giữa các thôn và dữ liệu lịch sử để đưa ra nhận xét tổng hợp.
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "processing") {
    return (
      <div className="p-6 flex items-center justify-center" style={{ minHeight: "60vh" }}>
        <div style={{
          background: "white", borderRadius: 24, padding: 40, maxWidth: 480, width: "100%",
          boxShadow: "0 8px 32px rgba(0,0,0,0.1)", textAlign: "center",
        }}>
          <div style={{
            width: 72, height: 72, borderRadius: "50%",
            background: "linear-gradient(135deg, #BE185D, #EC4899)",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 20px",
            boxShadow: "0 8px 20px rgba(190,24,93,0.35)",
            animation: processingDone ? "none" : "pulse 1.5s ease infinite",
          }}>
            {processingDone
              ? <CheckCircle size={32} style={{ color: "white" }} />
              : <Brain size={32} style={{ color: "white" }} />
            }
          </div>

          <h2 style={{ color: "#111827", fontWeight: 700, fontSize: "20px", marginBottom: 6 }}>
            {processingDone ? "Kiểm tra hoàn thành!" : "AI đang phân tích..."}
          </h2>
          <p style={{ color: "#9CA3AF", fontSize: "13px", marginBottom: 28 }}>
            Đang xử lý nhiệm vụ
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
            {processingSteps.map((step, i) => {
              const isDone = i < processingStep;
              const isActive = i === processingStep && !processingDone;
              return (
                <div key={step} style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "10px 14px", borderRadius: 10,
                  background: isDone ? "#ECFDF5" : isActive ? "#FDF2F8" : "#F9FAFB",
                  border: `1px solid ${isDone ? "#6EE7B7" : isActive ? "#F9A8D4" : "#F3F4F6"}`,
                  transition: "all 0.3s",
                }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: "50%",
                    background: isDone ? "#10B981" : isActive ? "#EC4899" : "#E5E7EB",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                    transition: "background 0.3s",
                  }}>
                    {isDone
                      ? <CheckCircle size={14} style={{ color: "white" }} />
                      : isActive
                      ? <Loader2 size={14} style={{ color: "white", animation: "spin 1s linear infinite" }} />
                      : <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#9CA3AF" }} />
                    }
                  </div>
                  <span style={{
                    fontSize: "13px", fontWeight: isActive ? 600 : 400,
                    color: isDone ? "#10B981" : isActive ? "#BE185D" : "#9CA3AF",
                    flex: 1, textAlign: "left",
                  }}>
                    {step}
                  </span>
                </div>
              );
            })}
          </div>

          {!processingDone && (
            <div style={{ height: 6, background: "#F3F4F6", borderRadius: 4, overflow: "hidden" }}>
              <div style={{
                height: "100%",
                width: `${(processingStep / (processingSteps.length - 1)) * 100}%`,
                background: "linear-gradient(90deg, #BE185D, #EC4899)",
                borderRadius: 4, transition: "width 0.4s ease",
              }} />
            </div>
          )}
        </div>
        <style>{`
          @keyframes pulse { 0%, 100% { box-shadow: 0 8px 20px rgba(190,24,93,0.35) } 50% { box-shadow: 0 8px 32px rgba(190,24,93,0.6) } }
          @keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        `}</style>
      </div>
    );
  }

  // Results phase
  const passCount = validationResult?.validCount || 0;
  const warnCount = validationResult?.warningCount || 0;
  const failCount = validationResult?.errorCount || 0;
  const totalCount = validationResult?.totalReports || 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl" style={{ color: "#111827", fontWeight: 700 }}>
            Kết quả Kiểm tra AI
          </h1>
          <p style={{ color: "#6B7280", fontSize: "14px" }}>Nhiệm vụ: {validationResult?.taskTitle}</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={() => setPhase("select")}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "8px 16px", borderRadius: 10,
              background: "#F3F4F6", border: "none", cursor: "pointer", fontFamily: "inherit",
              color: "#374151", fontSize: "13px",
            }}
          >
            <RefreshCw size={14} />
            Kiểm tra nhiệm vụ khác
          </button>
          <button
            onClick={() => onNavigate("tasks")}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "8px 16px", borderRadius: 10,
              background: "linear-gradient(135deg, #BE185D, #EC4899)",
              border: "none", cursor: "pointer", fontFamily: "inherit",
              color: "white", fontSize: "13px", fontWeight: 600,
              boxShadow: "0 4px 12px rgba(190,24,93,0.3)",
            }}
          >
            Về Danh sách Nhiệm vụ
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Tổng báo cáo", value: totalCount, icon: FileSpreadsheet, color: "#3B82F6", bg: "#EFF6FF", border: "#93C5FD" },
          { label: "Hợp lệ", value: passCount, icon: CheckCircle, color: "#10B981", bg: "#ECFDF5", border: "#6EE7B7" },
          { label: "Cảnh báo", value: warnCount, icon: AlertTriangle, color: "#F59E0B", bg: "#FFFBEB", border: "#FCD34D" },
          { label: "Lỗi", value: failCount, icon: XCircle, color: "#EF4444", bg: "#FEF2F2", border: "#FCA5A5" },
        ].map(({ label, value, icon: Icon, color, bg, border }) => (
          <div key={label} style={{
            background: bg, borderRadius: 16, padding: "16px 20px",
            border: `1px solid ${border}`, display: "flex", alignItems: "center", gap: 14,
          }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: "white", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon size={20} style={{ color }} />
            </div>
            <div>
              <div style={{ color, fontWeight: 800, fontSize: "28px", lineHeight: 1 }}>{value}</div>
              <div style={{ color, fontSize: "13px", opacity: 0.8 }}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* AI Summary */}
      {validationResult?.aiSummary && (
        <div style={{ background: "linear-gradient(to right, #FDF2F8, white)", borderRadius: 16, padding: 24, border: "1px solid #F9A8D4", boxShadow: "0 2px 10px rgba(236,72,153,0.05)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <Sparkles size={18} style={{ color: "#EC4899" }} />
            <h3 style={{ color: "#BE185D", fontWeight: 700, fontSize: "16px" }}>AI Nhận xét Tổng thể</h3>
          </div>
          <p style={{ color: "#374151", fontSize: "14px", lineHeight: 1.6, whiteSpace: "pre-line" }}>
            {validationResult.aiSummary}
          </p>
        </div>
      )}

      {/* Cross Report Warnings */}
      {validationResult?.crossReportWarnings && validationResult.crossReportWarnings.length > 0 && (
        <div style={{ background: "#FFFBEB", borderRadius: 16, padding: 20, border: "1px solid #FCD34D" }}>
           <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <AlertOctagon size={18} style={{ color: "#D97706" }} />
            <h3 style={{ color: "#92400E", fontWeight: 700, fontSize: "15px" }}>Cảnh báo Toàn nhiệm vụ (Cross-report)</h3>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {validationResult.crossReportWarnings.map((w: any, i: number) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                <div style={{ marginTop: 2 }}><AlertTriangle size={14} style={{ color: "#F59E0B" }} /></div>
                <div>
                  <span style={{ fontWeight: 600, fontSize: "13px", color: "#B45309" }}>{w.hamletName}: </span>
                  <span style={{ fontSize: "13px", color: "#92400E" }}>{w.message}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-6">
        {/* Issues List */}
        <div style={{ background: "white", borderRadius: 20, padding: 24, boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6", gridColumn: "span 2" }}>
          <h3 style={{ color: "#111827", fontWeight: 700, fontSize: "15px", marginBottom: 16 }}>
            Chi tiết Vấn đề Từng Báo cáo
          </h3>
          
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {validationResult?.reports.map((report: any, i: number) => {
              if (report.status === "VALID") return null;
              
              const isError = report.status === "INVALID";
              return (
                <div key={i} style={{
                  padding: "16px", borderRadius: 12,
                  background: isError ? "#FEF2F2" : "#FFFBEB",
                  border: `1px solid ${isError ? "#FCA5A5" : "#FCD34D"}`,
                }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      {isError ? <XCircle size={16} style={{ color: "#EF4444" }} /> : <AlertTriangle size={16} style={{ color: "#F59E0B" }} />}
                      <span style={{ fontWeight: 700, fontSize: "14px", color: "#111827" }}>Báo cáo: {report.hamletName}</span>
                    </div>
                    <span style={{ fontSize: "12px", padding: "2px 8px", borderRadius: 6, background: "white", fontWeight: 600, border: `1px solid ${isError ? "#FCA5A5" : "#FCD34D"}`, color: isError ? "#EF4444" : "#F59E0B" }}>
                      Điểm: {report.score}/100
                    </span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {report.errors?.map((err: any, idx: number) => (
                      <div key={`err-${idx}`} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                         <div style={{ marginTop: 2, flexShrink: 0 }}><XCircle size={12} style={{ color: "#EF4444" }} /></div>
                         <p style={{ color: "#991B1B", fontSize: "13px" }}>
                           <span style={{ fontWeight: 600 }}>{err.field}: </span>{err.message}
                         </p>
                      </div>
                    ))}
                    {report.warnings?.map((warn: any, idx: number) => (
                      <div key={`warn-${idx}`} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                         <div style={{ marginTop: 2, flexShrink: 0 }}><AlertTriangle size={12} style={{ color: "#F59E0B" }} /></div>
                         <p style={{ color: "#92400E", fontSize: "13px" }}>
                           <span style={{ fontWeight: 600 }}>{warn.field}: </span>{warn.message}
                         </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
            
            {(!validationResult?.reports || validationResult.reports.every((r: any) => r.status === "VALID")) && (
               <div style={{ padding: 24, textAlign: "center", color: "#10B981", background: "#ECFDF5", borderRadius: 12, border: "1px dashed #6EE7B7" }}>
                 Tất cả báo cáo đều hợp lệ. Không có vấn đề nào được tìm thấy.
               </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
