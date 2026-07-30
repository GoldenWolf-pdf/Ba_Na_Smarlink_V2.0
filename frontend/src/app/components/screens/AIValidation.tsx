import { useState, useEffect } from "react";
import { API_BASE_URL } from "@/config/api";
import {
  CheckCircle, AlertTriangle, XCircle, RefreshCw, Brain,
  FolderOpen, Loader2, FileSpreadsheet, ChevronRight, Sparkles, AlertOctagon, UploadCloud, File
} from "lucide-react";

import { Screen } from "@/app/types";

interface AIValidationProps {
  onNavigate: (screen: Screen) => void;
}

const processingSteps = [
  "Khởi tạo tiến trình",
  "Tải dữ liệu báo cáo từ R2",
  "Phân tích cấu trúc dữ liệu",
  "Chạy Rule Engine",
  "Kiểm tra tính nhất quán",
  "Sinh nhận xét tổng hợp (Gemini AI)",
  "Hoàn thành",
];

type Phase = "select" | "processing" | "results";

export function AIValidation({ onNavigate }: AIValidationProps) {
  const [phase, setPhase] = useState<Phase>("select");
  const [tasks, setTasks] = useState<any[]>([]);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  
  // Custom file upload state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [customFileResult, setCustomFileResult] = useState<any>(null);
  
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
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/api/ai/validation/tasks`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        // Lọc các task có ít nhất 4 thôn nộp
        const filtered = data.tasks.filter((t: any) => t.submissionCount >= 4);
        setTasks(filtered);
      }
    } catch (err) {
      console.error("Lỗi kết nối:", err);
    } finally {
      setLoadingTasks(false);
    }
  };

  const startTaskValidation = async () => {
    if (!selectedTaskId) return;
    setPhase("processing");
    runFakeProgress();
    try {
      const token = localStorage.getItem('access_token');
      const res = await fetch(`${API_BASE_URL}/api/ai/validation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ taskId: selectedTaskId })
      });
      if (!res.ok) throw new Error('Lỗi khi kiểm tra dữ liệu');
      const data = await res.json();
      setValidationResult(data);
      finishProgress();
    } catch (err: any) {
      setError(err.message);
      setPhase("select");
    }
  };

  const startFileValidation = async () => {
    if (!selectedFile) return;
    setPhase("processing");
    runFakeProgress();
    try {
      const token = localStorage.getItem('access_token');
      const formData = new FormData();
      formData.append("file", selectedFile);
      const res = await fetch(`${API_BASE_URL}/api/ai/validation/file`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      if (!res.ok) throw new Error('Lỗi kiểm tra file');
      const data = await res.json();
      setValidationResult({ ...data, isFile: true, fileName: selectedFile.name });
      finishProgress();
    } catch (err: any) {
      setError(err.message);
      setPhase("select");
    }
  };

  let progressInterval: any;
  const runFakeProgress = () => {
    setProcessingStep(0);
    setProcessingDone(false);
    setError(null);
    let step = 0;
    progressInterval = setInterval(() => {
      if (step < processingSteps.length - 2) {
        step++;
        setProcessingStep(step);
      }
    }, 1000);
  };
  
  const finishProgress = () => {
    clearInterval(progressInterval);
    setProcessingStep(processingSteps.length - 1);
    setProcessingDone(true);
    setTimeout(() => setPhase("results"), 1000);
  };

  if (phase === "select") {
    return (
      <div className="p-6 space-y-6 h-full flex flex-col">
        <div>
          <h1 className="text-2xl text-gray-900 font-bold">Kiểm tra Dữ liệu AI</h1>
          <p className="text-sm text-gray-500 mt-1">Hệ thống hỗ trợ kiểm tra nhiệm vụ hàng loạt hoặc kiểm tra file độc lập</p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">
            Lỗi: {error}
          </div>
        )}

        <div className="flex-1 grid grid-cols-2 gap-6 min-h-0">
          {/* Panel Trái: Theo Nhiệm vụ */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center">
                <FolderOpen className="text-purple-600" size={24} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Kiểm tra theo Nhiệm vụ</h2>
                <p className="text-sm text-gray-500">Chỉ hiển thị nhiệm vụ có đủ 4 thôn nộp</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
              {loadingTasks ? (
                <div className="flex justify-center p-8"><Loader2 className="animate-spin text-gray-400" /></div>
              ) : tasks.length === 0 ? (
                <div className="text-center text-gray-500 p-8 text-sm bg-gray-50 rounded-xl border border-dashed border-gray-200">
                  Chưa có nhiệm vụ nào đủ điều kiện (≥ 4 thôn đã nộp).
                </div>
              ) : (
                tasks.map(task => (
                  <button
                    key={task.id}
                    onClick={() => setSelectedTaskId(task.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all ${
                      selectedTaskId === task.id ? 'border-pink-300 bg-pink-50' : 'border-gray-100 bg-gray-50 hover:border-pink-200 hover:bg-pink-50/50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <FileSpreadsheet size={20} className={selectedTaskId === task.id ? 'text-pink-600' : 'text-emerald-500'} />
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900 text-sm">{task.title}</div>
                        <div className="text-xs text-gray-500 mt-1">Tiến độ nộp: <span className="font-medium text-gray-700">{task.submissionCount}/{task.totalHamlets}</span> thôn</div>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>

            <div className="pt-6 mt-auto border-t border-gray-100">
              <button
                disabled={!selectedTaskId}
                onClick={startTaskValidation}
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all ${
                  selectedTaskId ? 'bg-gradient-to-r from-pink-600 to-pink-500 text-white shadow-lg shadow-pink-200 hover:opacity-90' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                <Brain size={18} /> Bắt đầu kiểm tra AI (Nhiệm vụ)
              </button>
            </div>
          </div>

          {/* Panel Phải: Kiểm tra File Độc lập */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                <File className="text-blue-600" size={24} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Kiểm tra File Riêng lẻ</h2>
                <p className="text-sm text-gray-500">Tải lên file Excel (.xlsx, .xls) để AI đánh giá</p>
              </div>
            </div>

            <div className="flex-1 flex flex-col justify-center">
              <label 
                className={`w-full h-64 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-all ${
                  selectedFile ? 'border-blue-400 bg-blue-50' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'
                }`}
              >
                <input 
                  type="file" 
                  className="hidden" 
                  accept=".xlsx, .xls"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setSelectedFile(e.target.files[0]);
                    }
                  }}
                />
                {selectedFile ? (
                  <>
                    <FileSpreadsheet size={48} className="text-blue-500 mb-4" />
                    <div className="font-semibold text-gray-900">{selectedFile.name}</div>
                    <div className="text-xs text-gray-500 mt-1">{(selectedFile.size / 1024).toFixed(1)} KB</div>
                    <div className="mt-4 text-sm text-blue-600 font-medium">Nhấp để chọn file khác</div>
                  </>
                ) : (
                  <>
                    <UploadCloud size={48} className="text-gray-400 mb-4" />
                    <div className="font-semibold text-gray-700">Kéo thả hoặc nhấp để tải lên</div>
                    <div className="text-xs text-gray-500 mt-2">Hỗ trợ: .xlsx, .xls (Tối đa 10MB)</div>
                  </>
                )}
              </label>
            </div>

            <div className="pt-6 mt-auto border-t border-gray-100">
              <button
                disabled={!selectedFile}
                onClick={startFileValidation}
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all ${
                  selectedFile ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-200 hover:opacity-90' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                <Sparkles size={18} /> Phân tích File
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Same Processing and Results phase as original, with minor updates to support file results
  if (phase === "processing") {
    // ... logic processing cũ
    return (
      <div className="p-6 flex items-center justify-center" style={{ minHeight: "60vh" }}>
        <div style={{
          background: "white", borderRadius: 24, padding: 40, maxWidth: 480, width: "100%",
          boxShadow: "0 8px 32px rgba(0,0,0,0.1)", textAlign: "center",
        }}>
          <div style={{
            width: 72, height: 72, borderRadius: "50%",
            background: "linear-gradient(135deg, #BE185D, #EC4899)",
            display: "flex", alignItems: "center", justifyItems: "center", justifyContent: "center",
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
            Vui lòng chờ trong giây lát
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

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kết quả Phân tích</h1>
          <p className="text-sm text-gray-500">
            {validationResult?.isFile ? `File: ${validationResult.fileName}` : `Nhiệm vụ: ${validationResult?.taskTitle || 'Unknown'}`}
          </p>
        </div>
        <button
          onClick={() => { setPhase("select"); setSelectedFile(null); setSelectedTaskId(null); }}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50"
        >
          <RefreshCw size={16} /> Quay lại
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Brain className="text-pink-600" /> Nhận xét từ AI
        </h3>
        <div className="p-4 bg-pink-50 rounded-xl border border-pink-100 text-gray-800 text-sm whitespace-pre-line leading-relaxed">
          {validationResult?.aiSummary || validationResult?.summary || "Không có nhận xét chi tiết cho mục này. Dữ liệu có vẻ bình thường hoặc chưa thể phân tích sâu."}
        </div>
      </div>
      
      {validationResult?.reports && validationResult.reports.length > 0 && (
         <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mt-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <AlertOctagon className="text-amber-500" /> Vấn đề phát hiện ({validationResult.reports.length})
            </h3>
            <div className="space-y-4">
               {validationResult.reports.map((report: any, i: number) => {
                  const hamlet = report.hamletName || '';
                  
                  // Status-based styles and severity badges
                  let customBgClass = "bg-white border-gray-100";
                  let severityBadge = null;
                  
                  if (report.status === "INVALID") {
                     customBgClass = "bg-red-50 border-red-100";
                     severityBadge = <span className="px-2 py-0.5 text-xs font-semibold rounded bg-red-100 text-red-700">🔴 Lỗi</span>;
                  } else if (report.status === "WARNING") {
                     customBgClass = "bg-amber-50 border-amber-100";
                     severityBadge = <span className="px-2 py-0.5 text-xs font-semibold rounded bg-amber-100 text-amber-700">🟡 Cảnh báo</span>;
                  } else if (report.status === "VALID") {
                     customBgClass = "bg-green-50 border-green-100";
                     severityBadge = <span className="px-2 py-0.5 text-xs font-semibold rounded bg-green-100 text-green-700">🟢 Hợp lệ</span>;
                  }

                  return (
                     <div key={i} className={`p-4 rounded-xl border ${customBgClass}`}>
                        <div className="flex items-center justify-between mb-2">
                           <div className="font-semibold text-gray-900 text-sm">Báo cáo: {hamlet || 'Không rõ'}</div>
                           {severityBadge}
                        </div>
                        {report.errors?.map((e: any, idx: number) => (
                           <div key={idx} className="text-sm text-red-600 flex items-start gap-2 mb-1">
                              <XCircle size={16} className="mt-0.5 flex-shrink-0" /> 
                              <span><span className="font-semibold">{e.field || 'Lỗi'}:</span> {e.message}</span>
                           </div>
                        ))}
                        {report.warnings?.map((w: any, idx: number) => (
                           <div key={idx} className="text-sm text-amber-700 flex items-start gap-2 mb-1">
                              <AlertTriangle size={16} className="mt-0.5 flex-shrink-0" /> 
                              <span><span className="font-semibold">{w.field || 'Cảnh báo'}:</span> {w.message}</span>
                           </div>
                        ))}
                     </div>
                  );
               })}
            </div>
         </div>
      )}

      {/* Real AI Evaluation Box at the end */}
      {validationResult && !validationResult.isFile && (
         <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mt-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Brain className="text-pink-600" /> THỐNG KÊ CHI TIẾT
            </h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
              <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 text-center">
                <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">Tổng báo cáo</div>
                <div className="text-3xl font-extrabold text-gray-900 mt-2">{validationResult.totalReports || 0}</div>
              </div>
              <div className="bg-green-50 border border-green-100 rounded-2xl p-4 text-center">
                <div className="text-xs font-medium text-green-600 uppercase tracking-wider">Hợp lệ</div>
                <div className="text-3xl font-extrabold text-green-700 mt-2">{validationResult.validCount || 0}</div>
              </div>
              <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4 text-center">
                <div className="text-xs font-medium text-rose-600 uppercase tracking-wider">Số báo cáo lỗi</div>
                <div className="text-3xl font-extrabold text-rose-700 mt-2">{validationResult.errorCount || 0}</div>
              </div>
              <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 text-center">
                <div className="text-xs font-medium text-amber-600 uppercase tracking-wider">Có cảnh báo</div>
                <div className="text-3xl font-extrabold text-amber-700 mt-2">{validationResult.warningCount || 0}</div>
              </div>
            </div>

            <div className="bg-pink-50 border border-pink-100 rounded-xl p-4 flex items-start gap-3">
              <Sparkles className="text-pink-600 mt-0.5 flex-shrink-0" size={18} />
              <div>
                <span className="font-bold text-gray-950 text-sm">Khuyến nghị:</span>
                <p className="text-sm text-gray-700 mt-1">
                   {validationResult.errorCount > 0 
                      ? "Cần chỉnh sửa các lỗi bắt buộc trước khi phê duyệt báo cáo."
                      : "Dữ liệu hợp lệ, có thể tiến hành phê duyệt hoặc tổng hợp."}
                </p>
              </div>
            </div>
         </div>
      )}
    </div>
  );
}
