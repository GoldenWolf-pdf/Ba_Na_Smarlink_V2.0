import { useState, useRef, useEffect } from "react";
import { API_BASE_URL } from "@/config/api";
import { Bot, Send, Copy, Lightbulb, Sparkles, Folder, File, X, Search, FileText, Image as ImageIcon, Paperclip } from "lucide-react";
import { useToast } from "@/app/components/Toast";

const suggestions = [
  "Thôn nào chưa nộp báo cáo?",
  "Có bao nhiêu báo cáo đã hoàn thành?",
  "Top thôn có nhiều hộ nghèo?",
  "Bao nhiêu nhiệm vụ đang thực hiện?"
];

interface Message {
  role: "ai" | "user";
  text: string;
  time: string;
}

export function AIChatbot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      text: "Xin chào! Tôi là AI Trợ lý Ba Na SmartLink. Tôi có thể giúp bạn:\n• Trả lời các câu hỏi về dữ liệu dân cư, hộ nghèo\n• Thống kê báo cáo, nhiệm vụ\n• Giải đáp thắc mắc dựa trên tài liệu bạn đã tải lên (RAG)\n\nBạn muốn hỏi gì hôm nay?",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const { showToast } = useToast();
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Data Repository Popup State
  const [showRepoPopup, setShowRepoPopup] = useState(false);
  const [repoFiles, setRepoFiles] = useState<any[]>([]);
  const [repoSearch, setRepoSearch] = useState("");

  const fetchRepoFiles = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/api/data-repository/files`, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRepoFiles(data.files || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenRepo = () => {
    setShowRepoPopup(true);
    fetchRepoFiles();
  };

  const handleAttachRepoFile = async (file: any) => {
    setShowRepoPopup(false);
    setIsLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/api/ai/chat/ingest`, {
        method: "POST",
        headers: { 
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ attachmentId: file.id })
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [...prev, { role: "ai", text: `Đã nạp thành công tài liệu từ Kho dữ liệu: **${file.fileName || file.name}** (${data.result?.chunks || 0} chunks). Bạn có thể hỏi bất kỳ thông tin nào về tài liệu này!`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
      } else {
        alert("Lỗi khi nạp tài liệu từ Kho dữ liệu.");
      }
    } catch(err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    setMessages(prev => [...prev, { role: "user", text, time: timeStr }]);
    setInput("");
    setIsLoading(true);

    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/api/ai/chat/message`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ message: text })
      });

      if (!res.ok) {
        throw new Error("Lỗi khi kết nối đến AI.");
      }

      const data = await res.json();
      const resTime = new Date();
      const resTimeStr = `${resTime.getHours().toString().padStart(2, '0')}:${resTime.getMinutes().toString().padStart(2, '0')}`;
      
      setMessages(prev => [...prev, { role: "ai", text: data.reply, time: resTimeStr }]);
    } catch (err: any) {
      const errTime = new Date();
      const errTimeStr = `${errTime.getHours().toString().padStart(2, '0')}:${errTime.getMinutes().toString().padStart(2, '0')}`;
      setMessages(prev => [...prev, { role: "ai", text: `Đã xảy ra lỗi: ${err.message}`, time: errTimeStr }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Simple markdown formatter
  const formatMarkdown = (text: string) => {
    let formatted = text
      // Headers
      .replace(/^### (.*$)/gim, '<h3 style="font-weight: bold; font-size: 1.1em; margin-top: 8px;">$1</h3>')
      .replace(/^## (.*$)/gim, '<h2 style="font-weight: bold; font-size: 1.2em; margin-top: 8px;">$1</h2>')
      .replace(/^# (.*$)/gim, '<h1 style="font-weight: bold; font-size: 1.3em; margin-top: 8px;">$1</h1>')
      // Bold
      .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
      // Italic
      .replace(/\*(.*?)\*/gim, '<em>$1</em>')
      // Code blocks
      .replace(/```(.*?)```/gms, '<pre style="background: #111827; color: #fff; padding: 12px; border-radius: 8px; overflow-x: auto;"><code>$1</code></pre>')
      // Inline code
      .replace(/`(.*?)`/gim, '<code style="background: #F3F4F6; padding: 2px 4px; border-radius: 4px; font-family: monospace;">$1</code>')
      // Lists
      .replace(/^\s*-\s(.*)/gim, '<li style="margin-left: 20px; list-style-type: disc;">$1</li>')
      .replace(/^\s*\*\s(.*)/gim, '<li style="margin-left: 20px; list-style-type: disc;">$1</li>')
      // New lines
      .replace(/\n/gim, '<br />');

    // Fix consecutive lis by wrapping in ul (simple hack)
    formatted = formatted.replace(/(<li.*?>.*?<\/li>)/gms, '<ul style="margin: 4px 0;">$1</ul>');
    formatted = formatted.replace(/<\/ul><br \/><ul.*?>/gms, '');

    return { __html: formatted };
  };

  return (
    <div className="flex-1 flex min-h-0 w-full" style={{ background: "white" }}>
      {/* Sidebar History */}
      <div
        className="w-64 flex-shrink-0 border-r p-4 overflow-y-auto hidden md:block"
        style={{ background: "#FAFAFA", borderColor: "#E5E7EB" }}
      >
        <div className="font-semibold text-sm mb-4" style={{ color: "#374151" }}>
          Lịch sử Chat
        </div>
        <div className="text-xs text-gray-500 italic text-center mt-10">
          Chưa hỗ trợ lịch sử hiển thị ở thanh bên trong phiên bản này.
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div
          className="flex flex-shrink-0 items-center gap-3 px-6 py-3 border-b"
          style={{ borderColor: "#E5E7EB", background: "white", zIndex: 10 }}
        >
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "#BE185D" }}>
            <Bot size={20} className="text-white" />
          </div>
          <div>
            <div className="font-semibold text-sm" style={{ color: "#111827" }}>
              AI Trợ lý Ba Na SmartLink
            </div>
            <div style={{ color: "#10B981", fontSize: "12px", display: "flex", alignItems: "center", gap: 4 }}>
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
              Trực tuyến
            </div>
          </div>
          <div className="ml-auto hidden sm:flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl text-xs font-medium" style={{ background: "#FDF2F8", color: "#BE185D" }}>
              <Sparkles size={12} className="inline mr-1" />
              Powered by Gemini
            </span>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6" style={{ background: "#F9FAFB" }}>
          {messages.map((msg, i) => (
            <div key={i} className={`flex items-start gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
              {msg.role === "ai" && (
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm" style={{ background: "#BE185D" }}>
                  <Bot size={18} className="text-white" />
                </div>
              )}
              {msg.role === "user" && (
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-xs sm:text-sm font-bold shadow-sm" style={{ background: "#374151", color: "white" }}>
                  BẠN
                </div>
              )}
              <div className={`max-w-[85%] sm:max-w-[75%] ${msg.role === "user" ? "items-end" : "items-start"} flex flex-col gap-1`}>
                <div
                  className="px-4 py-3 rounded-2xl text-sm"
                  style={{
                    background: msg.role === "user" ? "#BE185D" : "white",
                    color: msg.role === "user" ? "white" : "#1F2937",
                    boxShadow: "0 1px 12px rgba(0,0,0,0.05)",
                    lineHeight: 1.6,
                    borderRadius: msg.role === "user" ? "16px 16px 0 16px" : "16px 16px 16px 0",
                  }}
                  dangerouslySetInnerHTML={msg.role === 'ai' ? formatMarkdown(msg.text) : { __html: msg.text.replace(/\n/g, '<br/>') }}
                />
                
                <div className="flex items-center gap-2 mt-1">
                  <span style={{ color: "#9CA3AF", fontSize: "11px" }}>{msg.time}</span>
                  {msg.role === "ai" && (
                    <>
                      <button className="p-1.5 rounded-lg hover:bg-gray-200 transition-colors" style={{ background: "#F3F4F6" }} title="Sao chép">
                        <Copy size={12} style={{ color: "#6B7280" }} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex items-start gap-3">
               <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm" style={{ background: "#BE185D" }}>
                  <Bot size={18} className="text-white" />
                </div>
                <div className="px-4 py-4 rounded-2xl bg-white shadow-sm flex items-center gap-1.5" style={{ borderRadius: "16px 16px 16px 0" }}>
                  <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: "0.15s" }}></div>
                  <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: "0.3s" }}></div>
                </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions */}
        <div className="px-4 sm:px-6 py-2 border-t flex gap-2 overflow-x-auto flex-shrink-0 hide-scrollbar" style={{ borderColor: "#E5E7EB", background: "white" }}>
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => sendMessage(s)}
              disabled={isLoading}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm transition-all hover:bg-pink-100 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: "#FDF2F8", color: "#BE185D" }}
            >
              <Lightbulb size={12} />
              {s}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="p-4 sm:px-6 sm:py-4 border-t flex-shrink-0" style={{ borderColor: "#E5E7EB", background: "white" }}>
          <div className="flex items-end gap-3 max-w-4xl mx-auto relative">
            <label className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all hover:bg-gray-200 cursor-pointer" style={{ background: "#F3F4F6", color: "#6B7280" }} title="Tải tài liệu lên từ máy">
              <Paperclip size={20} />
              <input type="file" className="hidden" accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg" onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setIsLoading(true);
                try {
                  const token = localStorage.getItem("access_token");
                  const formData = new FormData();
                  formData.append("file", file);
                  const res = await fetch(`${API_BASE_URL}/api/ai/chat/upload-context`, {
                    method: "POST",
                    headers: { "Authorization": `Bearer ${token}` },
                    body: formData
                  });
                  const data = await res.json();
                  if (res.ok && data.success) {
                    showToast("success", "Tải tài liệu thành công");
                    setMessages(prev => [...prev, { role: "ai", text: `Đã nạp thành công tài liệu: **${file.name}**. Bạn có thể hỏi bất kỳ thông tin nào về tài liệu này!`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
                  } else {
                    showToast("error", "Không thể tải tài liệu. Vui lòng thử lại.");
                  }
                } catch(err) { 
                  console.error(err); 
                  showToast("error", "Không thể tải tài liệu. Vui lòng thử lại.");
                } finally { 
                  setIsLoading(false);
                  if (e.target) e.target.value = ''; 
                }
              }} />
            </label>
            <button 
              onClick={handleOpenRepo}
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all hover:bg-gray-200" 
              style={{ background: "#F3F4F6", color: "#6B7280" }} 
              title="Mở từ Kho dữ liệu"
            >
              <Folder size={20} />
            </button>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(input);
                }
              }}
              placeholder="Hỏi AI về dữ liệu, báo cáo, thống kê (Shift + Enter để xuống dòng)..."
              className="flex-1 px-4 py-3 sm:px-5 sm:py-3.5 rounded-2xl text-sm sm:text-base outline-none resize-none transition-all"
              style={{ 
                background: "#F3F4F6", 
                color: "#1F2937",
                minHeight: "52px",
                maxHeight: "120px",
                lineHeight: "1.5"
              }}
              onFocus={(e) => { e.currentTarget.style.background = "#FDF2F8"; e.currentTarget.style.outline = "2px solid #BE185D"; }}
              onBlur={(e) => { e.currentTarget.style.background = "#F3F4F6"; e.currentTarget.style.outline = "none"; }}
            />
            <button
              onClick={() => sendMessage(input)}
              disabled={isLoading || !input.trim()}
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105"
              style={{ background: "#BE185D", boxShadow: "0 4px 12px rgba(190,24,93,0.25)" }}
            >
              <Send size={20} className="text-white ml-1" />
            </button>
          </div>
        </div>
      </div>

      {/* Repo Files Popup */}
      {showRepoPopup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50/50">
              <div className="flex items-center gap-2 text-gray-900 font-semibold">
                <Folder size={18} className="text-pink-600" />
                Mở từ Kho dữ liệu
              </div>
              <button onClick={() => setShowRepoPopup(false)} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100">
                <X size={18} />
              </button>
            </div>
            
            <div className="p-4 border-b border-gray-100">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Tìm kiếm tài liệu..." 
                  value={repoSearch}
                  onChange={(e) => setRepoSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-pink-500 transition-colors"
                />
              </div>
            </div>

            <div className="overflow-y-auto p-2" style={{ maxHeight: '400px' }}>
              {repoFiles.length === 0 ? (
                <div className="text-center text-gray-500 py-8 text-sm">Chưa có tài liệu nào trong kho.</div>
              ) : (
                <div className="space-y-1">
                  {repoFiles
                    .filter(f => (f.fileName || f.name || "").toLowerCase().includes(repoSearch.toLowerCase()))
                    .map((file, i) => (
                    <button 
                      key={i}
                      onClick={() => handleAttachRepoFile(file)}
                      className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 rounded-xl transition-colors text-left group"
                    >
                      <div className="w-10 h-10 rounded-lg bg-pink-50 flex items-center justify-center text-pink-600 flex-shrink-0 group-hover:bg-pink-100 transition-colors">
                        <FileText size={18} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm text-gray-900 truncate">{file.fileName || file.name}</div>
                        <div className="text-xs text-gray-500 flex gap-2 mt-0.5">
                          <span>{new Date(file.createdAt || Date.now()).toLocaleDateString('vi-VN')}</span>
                          <span>•</span>
                          <span>{file.fileSize ? (file.fileSize / 1024).toFixed(1) + ' KB' : 'Unknown'}</span>
                        </div>
                      </div>
                    </button>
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
