import React, { useState } from "react";

export function useConfirmModal() {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("");
  const [title, setTitle] = useState("");
  const [onConfirm, setOnConfirm] = useState<(() => void) | null>(null);

  const showConfirm = (
    msg: string,
    confirmTitle: string = "Confirm",
    onConfirmCallback: () => void
  ) => {
    setMessage(msg);
    setTitle(confirmTitle);
    setOnConfirm(() => onConfirmCallback);
    setVisible(true);
  };

  const ConfirmModal = visible ? (
    <div 
        className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30"
        style={{ zIndex: 100 }}
    >
      <div className="bg-white rounded-lg shadow-lg p-6 min-w-[300px]">
        <h2 className="text-lg font-bold mb-2">{title}</h2>
        <p className="mb-4">{message}</p>
        <div className="flex justify-end gap-2">
          <button
            className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
            onClick={() => setVisible(false)}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            onClick={() => {
              setVisible(false);
              if (onConfirm) onConfirm();
            }}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return { showConfirm, ConfirmModal };
}