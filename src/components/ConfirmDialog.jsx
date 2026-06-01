/**
 * ConfirmDialog.jsx
 *
 * A modal confirmation dialog rendered into a portal so it sits above
 * all other content regardless of stacking context.
 *
 * Props:
 *   isOpen    {boolean}  – controls visibility
 *   title     {string}   – bold heading inside the dialog
 *   message   {string}   – body text (supports a ReactNode for emphasis)
 *   confirmLabel {string} – label for the destructive confirm button
 *   onConfirm {function} – called when the user clicks the confirm button
 *   onCancel  {function} – called when the user cancels or presses Escape
 *   isPending {boolean}  – disables buttons and shows loading state
 */

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
  isPending = false,
}) {
  const cancelBtnRef = useRef(null);

  // Focus the Cancel button when the dialog opens (safer default focus)
  useEffect(() => {
    if (isOpen) {
      // Small delay lets the portal render before we try to focus
      const id = setTimeout(() => cancelBtnRef.current?.focus(), 30);
      return () => clearTimeout(id);
    }
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return createPortal(
    // Backdrop – clicking it cancels
    <div
      className="dialog-backdrop"
      role="presentation"
      onClick={onCancel}
    >
      {/* Dialog panel – stop clicks propagating to the backdrop */}
      <div
        className="dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        aria-describedby="dialog-message"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Red top strip */}
        <div className="dialog__strip" aria-hidden="true" />

        <div className="dialog__body">
          <div className="dialog__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6M14 11v6" />
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            </svg>
          </div>

          <h2 id="dialog-title" className="dialog__title">{title}</h2>
          <p  id="dialog-message" className="dialog__message">{message}</p>
        </div>

        <div className="dialog__actions">
          <button
            ref={cancelBtnRef}
            type="button"
            className="btn btn--secondary"
            onClick={onCancel}
            disabled={isPending}
          >
            Cancel
          </button>

          <button
            type="button"
            className="btn btn--danger"
            onClick={onConfirm}
            disabled={isPending}
            aria-busy={isPending}
          >
            {isPending ? "Deleting…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
