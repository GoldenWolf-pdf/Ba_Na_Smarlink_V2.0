import { useState, useEffect } from "react";
import { Search, FolderOpen, FileSpreadsheet, FileText, Download, Share2, Eye, Clock, Tag, ChevronRight, Grid, List, Plus, Upload } from "lucide-react";
import { API_BASE_URL } from "@/config/api";
import { useToast } from "@/app/components/Toast";

export function DataRepository() {
  const [view, setView] = useState<"grid" | "list">("list");
  const [search, setSearch] = useState("");
  const [folders, setFolders] = useState<any[]>([]);
  const [files, setFiles] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);

  const fetchRepository = async () => {
    try {
      const token = localStorage.getItem("access_token");
      let urlFolders = `${API_BASE_URL}/api/data-repository/folders`;
      if (currentFolderId) urlFolders += `?parentId=${currentFolderId}`;
      const resFolders = await fetch(urlFolders, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (resFolders.ok) {
        const data = await resFolders.json();
        setFolders(data.folders || []);
      }

      let urlFiles = `${API_BASE_URL}/api/data-repository/files?search=${search}`;
      if (currentFolderId) urlFiles += `&folderId=${currentFolderId}`;
      const resFiles = await fetch(urlFiles, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (resFiles.ok) {
        const data = await resFiles.json();
        setFiles(data.files || []);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchRepository();
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [search, currentFolderId]);

  const handleCreateFolder = async () => {
    const name = prompt("Nhập tên thư mục mới:");
    if (!name) return;
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(`${API_BASE_URL}/api/data-repository/folders`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ name, parentId: currentFolderId })
      });
      if (res.ok) {
        fetchRepository();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const { showToast } = useToast();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const token = localStorage.getItem("access_token");
      const formData = new FormData();
      formData.append("file", file);
      if (currentFolderId) formData.append("folderId", currentFolderId);

      const res = await fetch(`${API_BASE_URL}/api/data-repository/files/upload`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`
        },
        body: formData
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast("success", "Tải tài liệu thành công");
        fetchRepository();
      } else {
        showToast("error", "Lỗi tải lên", data.error || "Không thể tải tài liệu. Vui lòng thử lại.");
      }
    } catch (err) {
      console.error(err);
      showToast("error", "Lỗi tải lên", "Lỗi kết nối máy chủ");
    } finally {
      setIsUploading(false);
      if (e.target) e.target.value = ''; // Reset file input
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl" style={{ color: "#111827", fontWeight: 700 }}>
            Kho Dữ liệu
          </h1>
          <p style={{ color: "#6B7280", fontSize: "14px" }}>
            Quản lý và chia sẻ tài liệu báo cáo
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleCreateFolder}
            className="px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2"
            style={{ background: "#FDF2F8", color: "#BE185D" }}
          >
            <FolderOpen size={16} />
            Tạo thư mục
          </button>
          
          <label
            className="px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 cursor-pointer text-white"
            style={{ background: "#BE185D", opacity: isUploading ? 0.7 : 1 }}
          >
            <Upload size={16} />
            {isUploading ? "Đang tải..." : "Tải lên"}
            <input type="file" className="hidden" onChange={handleFileUpload} accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg" disabled={isUploading} />
          </label>

          <div className="flex items-center gap-1 ml-2 bg-gray-100 p-1 rounded-xl">
            <button
              onClick={() => setView("list")}
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: view === "list" ? "white" : "transparent" }}
            >
              <List size={14} style={{ color: view === "list" ? "#111827" : "#6B7280" }} />
            </button>
            <button
              onClick={() => setView("grid")}
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: view === "grid" ? "white" : "transparent" }}
            >
              <Grid size={14} style={{ color: view === "grid" ? "#111827" : "#6B7280" }} />
            </button>
          </div>
        </div>
      </div>

      {/* Search */}
      <div
        className="bg-white rounded-2xl p-4 flex items-center gap-4"
        style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
      >
        <div className="flex-1 relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#9CA3AF" }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm realtime (VD: dan so, ngheo)..."
            className="w-full pl-9 pr-4 py-2 rounded-xl text-sm outline-none"
            style={{ background: "#F3F4F6", border: "1.5px solid transparent", color: "#374151" }}
            onFocus={(e) => { (e.target as HTMLInputElement).style.border = "1.5px solid #BE185D"; (e.target as HTMLInputElement).style.background = "#fff"; }}
            onBlur={(e) => { (e.target as HTMLInputElement).style.border = "1.5px solid transparent"; (e.target as HTMLInputElement).style.background = "#F3F4F6"; }}
          />
        </div>
      </div>

      {/* Folders */}
      {folders.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            {currentFolderId && (
               <button onClick={() => setCurrentFolderId(null)} className="text-sm font-medium" style={{color: "#BE185D"}}>Thư mục gốc</button>
            )}
            {currentFolderId && <ChevronRight size={14} style={{color: "#9CA3AF"}}/>}
            <h3 className="font-semibold" style={{ color: "#111827" }}>
              Thư mục {currentFolderId ? "con" : ""}
            </h3>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {folders.map((f) => (
              <div
                key={f.id}
                onClick={() => setCurrentFolderId(f.id)}
                className="flex items-center gap-3 p-4 bg-white rounded-xl cursor-pointer transition-all"
                style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
                onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 16px rgba(190,24,93,0.1)")}
                onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.boxShadow = "0 1px 8px rgba(0,0,0,0.06)")}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "#F5F3FF" }}>
                  <FolderOpen size={20} style={{ color: "#8B5CF6" }} />
                </div>
                <div>
                  <div className="font-semibold text-sm" style={{ color: "#111827" }}>{f.name}</div>
                  <div style={{ color: "#9CA3AF", fontSize: "12px" }}>{f.count} tài liệu</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Files */}
      <div
        className="bg-white rounded-2xl overflow-hidden"
        style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
      >
        <div className="px-5 py-3 border-b flex items-center justify-between" style={{ borderColor: "#F3F4F6" }}>
          <h3 className="font-semibold text-sm" style={{ color: "#111827" }}>
            Tài liệu
          </h3>
          <div className="flex items-center gap-1.5" style={{ color: "#9CA3AF", fontSize: "12px" }}>
            <Clock size={12} />
            Sắp xếp theo ngày
          </div>
        </div>
        <table className="w-full">
          <thead>
            <tr style={{ background: "#F9FAFB", borderBottom: "1px solid #E5E7EB" }}>
              {["Tên Tài liệu", "Thôn", "Nhãn", "Kích thước", "Ngày cập nhật", "Thao tác"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider" style={{ color: "#6B7280" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {files.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm" style={{ color: "#9CA3AF" }}>Chưa có tài liệu nào.</td>
              </tr>
            ) : files.map((file, i) => (
              <tr
                key={file.id}
                style={{ borderBottom: i < files.length - 1 ? "1px solid #F3F4F6" : "none" }}
                onMouseEnter={(e) => ((e.currentTarget as HTMLTableRowElement).style.background = "#FAFAFA")}
                onMouseLeave={(e) => ((e.currentTarget as HTMLTableRowElement).style.background = "transparent")}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ background: file.type === "excel" ? "#ECFDF5" : "#FEF2F2" }}
                    >
                      {file.type === "excel" ? (
                        <FileSpreadsheet size={15} style={{ color: "#10B981" }} />
                      ) : (
                        <FileText size={15} style={{ color: "#EF4444" }} />
                      )}
                    </div>
                    <span className="font-medium text-sm" style={{ color: "#111827" }}>
                      {file.name}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm" style={{ color: "#6B7280" }}>
                  {file.village || "—"}
                </td>
                <td className="px-4 py-3">
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium" style={{ background: "#FDF2F8", color: "#BE185D" }}>
                    {file.tag}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm" style={{ color: "#6B7280" }}>{file.size}</td>
                <td className="px-4 py-3 text-sm" style={{ color: "#6B7280" }}>{file.date}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors" style={{ background: "#F3F4F6" }} title="Tải xuống">
                      <Download size={13} style={{ color: "#4B5563" }} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
