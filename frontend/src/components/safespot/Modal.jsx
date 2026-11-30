import { useEffect } from "react";
import { X } from "lucide-react";

export const Modal = ({ open, onClose, title, subtitle, icon, children, testId, width = "max-w-lg", side = false }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className={`ss-fade fixed inset-0 z-[3000] flex items-end justify-center sm:items-center sm:p-6 ${side ? "bg-black/30 lg:justify-end" : "bg-black/60 backdrop-blur-sm"}`}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      data-testid={`${testId}-overlay`}
    >
      <div data-testid={testId} className={`ss-rise glass-strong w-full ${width} max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl`}>
        <div className="sticky top-0 z-10 flex items-start gap-3 border-b border-[#1E293B] bg-[#0B1120]/80 px-6 py-5 backdrop-blur-xl">
          {icon}
          <div className="flex-1">
            <h2 className="font-display text-lg font-semibold text-white">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-slate-400">{subtitle}</p>}
          </div>
          <button onClick={onClose} data-testid={`${testId}-close`} className="rounded-full p-2 text-slate-400 transition-colors hover:bg-white/5 hover:text-white" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="px-6 py-6">{children}</div>
      </div>
    </div>
  );
};
