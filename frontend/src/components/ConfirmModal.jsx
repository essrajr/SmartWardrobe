import { useEffect } from "react";

export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !loading) onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="sw-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sw-confirm-title"
      onClick={() => {
        if (!loading) onCancel();
      }}
    >
      <div className="sw-modal" onClick={(e) => e.stopPropagation()}>
        <h3 id="sw-confirm-title" className="sw-section-title" style={{ fontSize: "1.15rem" }}>
          {title}
        </h3>
        <p style={{ color: "var(--sw-ink-secondary)", margin: "0.6rem 0 1.4rem", fontSize: "0.92rem" }}>
          {message}
        </p>
        <div className="d-flex justify-content-end gap-2">
          <button type="button" className="sw-btn sw-btn-secondary" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </button>
          <button type="button" className="sw-btn sw-btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? "Deleting..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
