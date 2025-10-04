import { ReactNode } from "react";

type ModalProps = {
  open: boolean;
  title?: string;
  children: ReactNode;
  onClose: () => void;
  confirmLabel?: string;
  zIndex?: number;
  className?: string;
};

export default function Modal({
  open,
  title,
  children,
  onClose,
  confirmLabel = "OK",
  zIndex = 50,
  className = "",
}: ModalProps) {
  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 flex items-center justify-center bg-black bg-opacity-30 ${className}`}
      style={{ zIndex }} 
    >
      <div className="bg-white rounded-lg shadow-lg p-6 min-w-[300px]">
        {title && <h2 className="text-lg font-bold mb-2">{title}</h2>}
        <div className="mb-4">{children}</div>
        <div className="flex justify-end">
          <button
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            onClick={onClose}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
