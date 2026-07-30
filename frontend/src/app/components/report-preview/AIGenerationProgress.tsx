import React, { useEffect, useState } from "react";
import { Sparkles, CheckCircle2, Cpu, FileText, Database, BarChart3, Brain } from "lucide-react";

interface AIGenerationProgressProps {
  onComplete: () => void;
  durationSeconds?: number;
}

interface StepItem {
  icon: React.ElementType;
  text: string;
  threshold: number; // Percentage threshold to reach step
}

const STEPS: StepItem[] = [
  { icon: Database, text: "🔍 Đang thu thập dữ liệu từ hệ thống...", threshold: 18 },
  { icon: BarChart3, text: "📊 Đang tổng hợp số liệu các thôn...", threshold: 40 },
  { icon: Brain, text: "🧠 AI đang phân tích và phát hiện bất thường...", threshold: 65 },
  { icon: Cpu, text: "✍️ AI đang soạn thảo báo cáo...", threshold: 85 },
  { icon: FileText, text: "📄 Đang tạo bản xem trước...", threshold: 96 },
  { icon: CheckCircle2, text: "✅ Hoàn thành.", threshold: 100 },
];

export const AIGenerationProgress: React.FC<AIGenerationProgressProps> = ({
  onComplete,
  durationSeconds = 8,
}) => {
  const [progress, setProgress] = useState(0);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  useEffect(() => {
    const totalMs = durationSeconds * 1000;
    const intervalMs = 50;
    const increment = (100 / totalMs) * intervalMs;

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + increment;
        if (next >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            onComplete();
          }, 400);
          return 100;
        }
        return next;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [durationSeconds, onComplete]);

  // Update step index based on progress
  useEffect(() => {
    const activeIdx = STEPS.findIndex((s) => progress <= s.threshold);
    if (activeIdx !== -1) {
      setCurrentStepIndex(activeIdx);
    } else {
      setCurrentStepIndex(STEPS.length - 1);
    }
  }, [progress]);

  const CurrentIcon = STEPS[currentStepIndex].icon;

  return (
    <div className="flex flex-col items-center justify-center p-8 md:p-12 min-h-[600px] w-full bg-white rounded-2xl border border-gray-100 shadow-sm transition-all duration-300">
      <style>{`
        @keyframes spinSlow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spinSlow 8s linear infinite;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
      `}</style>

      {/* Decorative AI Glow Badge */}
      <div className="relative mb-8">
        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-pink-500 via-rose-500 to-purple-600 flex items-center justify-center shadow-lg shadow-pink-200 animate-pulse">
          <Sparkles className="w-10 h-10 text-white animate-spin-slow" />
        </div>
        <div className="absolute -bottom-2 -right-2 bg-white rounded-full p-1.5 shadow-md border border-gray-100">
          <CurrentIcon className="w-5 h-5 text-pink-600" />
        </div>
      </div>

      {/* Main Title */}
      <h3 className="text-xl font-bold text-gray-900 mb-1 flex items-center gap-2">
        <span>SmartLink AI Engine</span>
      </h3>
      <p className="text-xs text-gray-500 mb-8">Đang xử lý dữ liệu và khởi tạo văn bản hành chính theo chuẩn NĐ 30/2020</p>

      {/* Current Step Text Card */}
      <div className="w-full max-w-md bg-pink-50/50 border border-pink-100 rounded-2xl p-4 mb-8 text-center transition-all duration-300 transform scale-100">
        <div className="flex items-center justify-center gap-2.5 text-pink-700 font-semibold text-sm">
          <CurrentIcon className="w-5 h-5 animate-bounce" />
          <span key={currentStepIndex} className="animate-fadeIn">
            {STEPS[currentStepIndex].text}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full max-w-md space-y-2 mb-8">
        <div className="flex justify-between items-center text-xs font-semibold">
          <span className="text-gray-500">Tiến trình AI</span>
          <span className="text-pink-600">{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden p-0.5 border border-gray-200">
          <div
            className="h-full bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 rounded-full transition-all duration-150 ease-out shadow-sm"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Steps Checklist */}
      <div className="w-full max-w-md space-y-2.5 text-left border-t border-gray-100 pt-6">
        {STEPS.map((step, idx) => {
          const isDone = progress >= step.threshold;
          const isCurrent = idx === currentStepIndex;
          const StepIcon = step.icon;

          return (
            <div
              key={idx}
              className={`flex items-center gap-3 text-xs px-3 py-2 rounded-xl transition-all ${
                isCurrent
                  ? "bg-pink-100/60 font-semibold text-pink-900 translate-x-1"
                  : isDone
                  ? "text-gray-700 font-medium"
                  : "text-gray-400 opacity-60"
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                  isDone
                    ? "bg-emerald-500 text-white"
                    : isCurrent
                    ? "bg-pink-600 text-white animate-pulse"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {isDone ? "✓" : idx + 1}
              </div>
              <span className="flex-1">{step.text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
