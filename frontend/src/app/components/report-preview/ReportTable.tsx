import React from "react";
import { TableDataRow } from "./types";

interface ReportTableProps {
  title?: string;
  statistics: TableDataRow[];
}

export const ReportTable: React.FC<ReportTableProps> = ({
  title = "I. SỐ LIỆU TỔNG HỢP",
  statistics
}) => {
  return (
    <div className="w-full mb-6 font-serif">
      {/* Section Title */}
      <h3 className="text-[14pt] font-bold mb-3 tracking-wide" style={{ color: "#2563EB" }}>
        {title}
      </h3>

      {/* Table */}
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-[13pt] text-black" style={{ border: "1px solid #4B5563" }}>
          <thead>
            <tr className="bg-gray-50/50">
              <th
                className="text-left font-semibold px-3 py-2 border border-gray-600 w-3/5"
                style={{ borderColor: "#4B5563" }}
              >
                Chỉ tiêu
              </th>
              <th
                className="text-left font-semibold px-3 py-2 border border-gray-600 w-2/5"
                style={{ borderColor: "#4B5563" }}
              >
                Số liệu
              </th>
            </tr>
          </thead>
          <tbody>
            {statistics.map((row, idx) => (
              <tr key={idx} className="hover:bg-gray-50/30">
                <td className="px-3 py-1.5 border" style={{ borderColor: "#4B5563" }}>
                  {row.indicator}
                </td>
                <td className="px-3 py-1.5 border" style={{ borderColor: "#4B5563" }}>
                  {row.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
