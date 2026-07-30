import React from "react";

interface ReportSignatureProps {
  signatory: {
    onBehalfOf: string;
    title: string;
    note: string;
  };
}

export const ReportSignature: React.FC<ReportSignatureProps> = ({ signatory }) => {
  return (
    <div className="w-full mt-10 font-serif text-black">
      <div className="flex justify-end">
        <div className="text-center w-72 space-y-1">
          <div className="font-bold text-[12pt] uppercase leading-tight">
            {signatory.onBehalfOf}
          </div>
          <div className="font-bold text-[12pt] uppercase tracking-wide">
            {signatory.title}
          </div>
          <div className="italic text-[11pt] text-gray-700 mt-1">
            {signatory.note}
          </div>

          {/* Reserved space for digital/physical signature & seal */}
          <div className="h-28 flex items-center justify-center">
            {/* Visual simulation tag or blank signature space */}
            <div className="border border-dashed border-gray-300 rounded px-3 py-1 text-xs text-gray-400 font-sans italic opacity-70">
              [Khu vực ký và đóng dấu]
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
