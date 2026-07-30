import React from "react";
import { DemographicFluctuation } from "./types";

interface ReportSectionsProps {
  demographics: DemographicFluctuation[];
  assessments: string[];
  recommendations: string[];
}

export const ReportSections: React.FC<ReportSectionsProps> = ({
  demographics,
  assessments,
  recommendations
}) => {
  return (
    <div className="w-full space-y-6 font-serif text-[13pt] leading-relaxed text-black">
      {/* Section II: Biến động nhân khẩu */}
      <div>
        <h3 className="text-[14pt] font-bold mb-3 tracking-wide" style={{ color: "#2563EB" }}>
          II. BIẾN ĐỘNG NHÂN KHẨU
        </h3>
        <ul className="space-y-2 pl-2">
          {demographics.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="font-bold">•</span>
              <span>
                {item.label}: <span className="font-normal">{item.count}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Section III: Nhận xét - Đánh giá */}
      <div>
        <h3 className="text-[14pt] font-bold mb-3 tracking-wide" style={{ color: "#2563EB" }}>
          III. NHẬN XÉT - ĐÁNH GIÁ
        </h3>
        <ul className="space-y-2 pl-2">
          {assessments.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="font-semibold">-</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Section IV: Kiến nghị - Đề xuất */}
      <div>
        <h3 className="text-[14pt] font-bold mb-3 tracking-wide" style={{ color: "#2563EB" }}>
          IV. KIẾN NGHỊ - ĐỀ XUẤT
        </h3>
        <ul className="space-y-2 pl-2">
          {recommendations.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="font-semibold">-</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
