import React from "react";

export default function Modal({ open, onClose, title, maxWidth = 460, children }: {
  open: boolean; onClose: () => void; title?: string; maxWidth?: number; children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-lg shadow-xl overflow-hidden mx-4" style={{ width: "100%", maxWidth }}>
        {title && (
          <div className="px-6 py-4 border-b border-[#f0f0f0] flex items-center justify-between">
            <h3 className="text-[16px] font-semibold text-[#262626]">{title}</h3>
            <button onClick={onClose} className="text-[#8c8c8c] hover:text-[#262626] transition-colors w-6 h-6 flex items-center justify-center rounded">
              <span className="text-[18px] leading-none">&times;</span>
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
