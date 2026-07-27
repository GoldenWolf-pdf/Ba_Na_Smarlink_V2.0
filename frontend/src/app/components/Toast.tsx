import { useState, useEffect, createContext, useContext, useCallback } from "react";
import { CheckCircle, Info, AlertTriangle, XCircle, X } from "lucide-react";

export type ToastType = "success" | "info" | "warning" | "error";

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}

interface ToastContextValue {
  showToast: (type: ToastType, title: string, message?: string) => void;
}

export const ToastContext = createContext<ToastContextValue>({ showToast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

const toastStyles: Record<ToastType, { icon: React.ComponentType<any>, iconColor: string, borderColor: string, bg: string }> = {
  success: { icon: CheckCircle, iconColor: "#10B981", borderColor: "#6EE7B7", bg: "#ECFDF5" },
  info: { icon: Info, iconColor: "#EC4899", borderColor: "#F9A8D4", bg: "#FDF2F8" },
  warning: { icon: AlertTriangle, iconColor: "#F59E0B", borderColor: "#FCD34D", bg: "#FFFBEB" },
  error: { icon: XCircle, iconColor: "#EF4444", borderColor: "#FCA5A5", bg: "#FEF2F2" },
};

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: (id: string) => void }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const showTimer = setTimeout(() => setVisible(true), 10);
    const hideTimer = setTimeout(() => {
      setVisible(false);
      setTimeout(() => onRemove(toast.id), 300);
    }, 4000);
    return () => { clearTimeout(showTimer); clearTimeout(hideTimer); };
  }, [toast.id, onRemove]);

  const style = toastStyles[toast.type];
  const Icon = style.icon;

  return (
    <div
      style={{
        transform: visible ? "translateX(0)" : "translateX(110%)",
        opacity: visible ? 1 : 0,
        transition: "transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.3s ease",
        background: "white",
        border: `1px solid ${style.borderColor}`,
        borderLeft: `4px solid ${style.iconColor}`,
        borderRadius: "12px",
        padding: "12px 16px",
        display: "flex",
        alignItems: "flex-start",
        gap: "12px",
        boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
        minWidth: "300px",
        maxWidth: "380px",
      }}
    >
      <div
        style={{
          width: 32, height: 32, borderRadius: 8,
          background: style.bg,
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        }}
      >
        <Icon size={16} style={{ color: style.iconColor }} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ color: "#111827", fontSize: "14px", fontWeight: 600 }}>{toast.title}</div>
        {toast.message && (
          <div style={{ color: "#6B7280", fontSize: "13px", marginTop: 2 }}>{toast.message}</div>
        )}
      </div>
      <button
        onClick={() => { setVisible(false); setTimeout(() => onRemove(toast.id), 300); }}
        style={{ color: "#9CA3AF", background: "none", border: "none", cursor: "pointer", padding: 2, flexShrink: 0 }}
      >
        <X size={14} />
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((type: ToastType, title: string, message?: string) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, type, title, message }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        style={{
          position: "fixed",
          top: "80px",
          right: "24px",
          zIndex: 9999,
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          pointerEvents: "none",
        }}
      >
        {toasts.map((t) => (
          <div key={t.id} style={{ pointerEvents: "all" }}>
            <ToastItem toast={t} onRemove={removeToast} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
