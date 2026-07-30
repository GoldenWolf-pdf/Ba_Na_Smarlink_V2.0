import React from "react";
import { ReportHeaderData } from "./types";

interface ReportHeaderProps {
  header: ReportHeaderData;
}

export const ReportHeader: React.FC<ReportHeaderProps> = ({ header }) => {
  return (
    <div className="w-full mb-6 font-serif text-[#000000]">
      {/* Top Administrative Header (2 Columns) */}
      <div className="grid grid-cols-12 gap-2 text-center text-[13pt] leading-tight mb-6">
        {/* Left Column: Issuing Authority */}
        <div className="col-span-5 flex flex-col items-center">
          <div className="font-bold text-[12pt] uppercase tracking-wide">
            {header.issuingAuthority}
          </div>
          <div className="text-[12pt] font-semibold mt-1">
            {header.docNumber}
          </div>
        </div>

        {/* Right Column: National Motto */}
        <div className="col-span-7 flex flex-col items-center">
          <div className="font-bold text-[12pt] uppercase tracking-tight">
            {header.nationalTitle}
          </div>
          <div className="font-bold text-[12pt] mt-0.5 relative inline-block">
            {header.motto}
            <div className="w-2/3 mx-auto h-[1px] bg-black mt-1"></div>
          </div>
          <div className="italic text-[12pt] mt-2 self-end pr-4">
            {header.locationAndDate}
          </div>
        </div>
      </div>

      {/* Main Title Section */}
      <div className="text-center my-6 space-y-1">
        <h1 className="text-[16pt] font-bold uppercase tracking-wider text-black">
          {header.title}
        </h1>
        <h2 className="text-[14pt] font-bold text-black max-w-xl mx-auto">
          {header.subtitle}
        </h2>
      </div>

      {/* Recipient Section */}
      <div className="text-[13pt] my-4 leading-normal">
        <span className="italic">Kính gửi: </span>
        <span className="font-normal">{header.recipient}</span>
      </div>
    </div>
  );
};
