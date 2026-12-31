import type { ReactNode } from "react";

type DeleteModalProps = {
  isOpen: boolean;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  isDeleting?: boolean;
  onCancel: () => void;
  onConfirm: () => void | Promise<void>;
};

export default function DeleteModal({
  isOpen,
  title,
  description,
  confirmLabel = "Delete",
  isDeleting = false,
  onCancel,
  onConfirm,
}: DeleteModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-heading"
    >
      <div className="w-full max-w-md rounded-2xl border border-panel-border bg-panel-solid p-5 shadow-xl">
        <h2 id="delete-modal-heading" className="text-xl font-semibold">
          {title}
        </h2>

        <div className="mt-3 text-muted-foreground">{description}</div>

        <p className="mt-2 text-sm text-danger-zone-title">
          This action cannot be undone.
        </p>

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            className="rounded-lg border border-panel-divider px-4 py-2 opacity-75 transition-opacity hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-50"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </button>

          <button
            type="button"
            className="rounded-lg border border-danger-zone-border bg-danger-zone-button px-4 py-2 font-semibold text-danger-zone-title opacity-75 transition-opacity hover:opacity-100 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isDeleting}
            onClick={onConfirm}
          >
            {isDeleting ? "Deleting..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
