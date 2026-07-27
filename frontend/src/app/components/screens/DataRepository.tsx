import { useState } from "react";
import { Search, FolderOpen, FileSpreadsheet, FileText, Download, Share2, Eye, Clock, Tag, ChevronRight, Grid, List } from "lucide-react";

const folders = [
  { name: "2025", count: 48, color: "#8B5CF6", bg: "#F5F3FF" },
  { name: "2026", count: 24, color: "#BE185D", bg: "#FDF2F8" },
  { name: "2027", count: 0, color: "#9CA3AF", bg: "#F9FAFB" },
];

const files = [
  { name: "Báo cáo dân số T6-2026.xlsx", size: "2.4 MB", date: "03/07/2026", tag: "Dân số", type: "excel", village: "Thôn 2" },
  { name: "Thống kê hộ nghèo Q2-2026.xlsx", size: "1.8 MB", date: "01/07/2026", tag: "Xã hội", type: "excel", village: "Thôn 7" },
  { name: "Báo cáo an ninh T6-2026.pdf", size: "540 KB", date: "30/06/2026", tag: "An ninh", type: "pdf", village: "Toàn xã" },
  { name: "Thống kê trẻ em Q2-2026.xlsx", size: "1.2 MB", date: "30/06/2026", tag: "Y tế", type: "excel", village: "Thôn 5" },
  { name: "Báo cáo dân số T5-2026.xlsx", size: "2.1 MB", date: "05/06/2026", tag: "Dân số", type: "excel", village: "Thôn 3" },
  { name: "Hướng dẫn sử dụng hệ thống.pdf", size: "3.2 MB", date: "01/01/2026", tag: "Tài liệu", type: "pdf", village: "" },
];

export function DataRepository() {
  const [view, setView] = useState<"grid" | "list">("list");
  const [search, setSearch] = useState("");

  const filtered = files.filter((f) => f.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl" style={{ color: "#111827", fontWeight: 700 }}>
            Kho Dữ liệu Chung
          </h1>
          <p style={{ color: "#6B7280", fontSize: "14px" }}>
            Quản lý và chia sẻ tài liệu báo cáo
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView("list")}
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: view === "list" ? "#BE185D" : "#F3F4F6" }}
          >
            <List size={16} style={{ color: view === "list" ? "white" : "#6B7280" }} />
          </button>
          <button
            onClick={() => setView("grid")}
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: view === "grid" ? "#BE185D" : "#F3F4F6" }}
          >
            <Grid size={16} style={{ color: view === "grid" ? "white" : "#6B7280" }} />
          </button>
        </div>
      </div>

      {/* Search + Filter */}
      <div
        className="bg-white rounded-2xl p-4 flex items-center gap-4"
        style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
      >
        <div className="flex-1 relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#9CA3AF" }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm tài liệu, báo cáo..."
            className="w-full pl-9 pr-4 py-2 rounded-xl text-sm outline-none"
            style={{ background: "#F3F4F6", border: "1.5px solid transparent", color: "#374151" }}
            onFocus={(e) => { (e.target as HTMLInputElement).style.border = "1.5px solid #BE185D"; (e.target as HTMLInputElement).style.background = "#fff"; }}
            onBlur={(e) => { (e.target as HTMLInputElement).style.border = "1.5px solid transparent"; (e.target as HTMLInputElement).style.background = "#F3F4F6"; }}
          />
        </div>
        {["Dân số", "Xã hội", "Y tế", "An ninh"].map((t) => (
          <button
            key={t}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm"
            style={{ background: "#F3F4F6", color: "#6B7280" }}
          >
            <Tag size={12} />
            {t}
          </button>
        ))}
      </div>

      {/* Folders */}
      <div>
        <h3 className="font-semibold mb-3" style={{ color: "#111827" }}>
          Thư mục
        </h3>
        <div className="grid grid-cols-4 gap-3">
          {folders.map((f) => (
            <div
              key={f.name}
              className="flex items-center gap-3 p-4 bg-white rounded-xl cursor-pointer transition-all"
              style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
              onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 16px rgba(190,24,93,0.1)")}
              onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.boxShadow = "0 1px 8px rgba(0,0,0,0.06)")}
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: f.bg }}>
                <FolderOpen size={20} style={{ color: f.color }} />
              </div>
              <div>
                <div className="font-semibold text-sm" style={{ color: "#111827" }}>{f.name}</div>
                <div style={{ color: "#9CA3AF", fontSize: "12px" }}>{f.count} tài liệu</div>
              </div>
              <ChevronRight size={14} className="ml-auto" style={{ color: "#9CA3AF" }} />
            </div>
          ))}
        </div>
      </div>

      {/* Recent Files */}
      <div
        className="bg-white rounded-2xl overflow-hidden"
        style={{ boxShadow: "0 1px 8px rgba(0,0,0,0.06)", border: "1px solid #F3F4F6" }}
      >
        <div className="px-5 py-3 border-b flex items-center justify-between" style={{ borderColor: "#F3F4F6" }}>
          <h3 className="font-semibold text-sm" style={{ color: "#111827" }}>
            Tài liệu Gần đây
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
            {filtered.map((file, i) => (
              <tr
                key={i}
                style={{ borderBottom: i < filtered.length - 1 ? "1px solid #F3F4F6" : "none" }}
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
                    <button className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "#FDF2F8" }}>
                      <Eye size={13} style={{ color: "#BE185D" }} />
                    </button>
                    <button className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "#ECFDF5" }}>
                      <Download size={13} style={{ color: "#10B981" }} />
                    </button>
                    <button className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "#F3F4F6" }}>
                      <Share2 size={13} style={{ color: "#6B7280" }} />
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
