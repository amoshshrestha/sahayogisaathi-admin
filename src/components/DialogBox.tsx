import {
  useEffect,
  useId,
  useRef,
  type FormEvent,
  type ReactNode,
} from "react";

import LoadingSpinner from "./LoadingSpinner";

const THEME = {
  overlay:
    "fixed inset-0 z-[100] flex items-center justify-center bg-[#17324d]/50 p-4 backdrop-blur-[3px]",

  panel:
    "flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl bg-surface shadow-2xl",

  eyebrow:
    "text-xs font-bold uppercase tracking-[1.5px] text-[#16404D]",

  title:
    "mt-1.5 font-display text-2xl font-medium tracking-tight text-ink",

  description: "mt-2 text-sm text-muted",

  closeButton:
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-soft hover:text-ink disabled:cursor-not-allowed disabled:opacity-50",

  primaryButton:
    "rounded-lg bg-[#16404D] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#225e68] disabled:cursor-not-allowed disabled:opacity-50",

  secondaryButton:
    "rounded-lg border border-line px-5 py-2.5 text-sm font-semibold text-[#16404D] transition hover:border-[#16404D] hover:bg-blush disabled:cursor-not-allowed disabled:opacity-50",

  dangerButton:
    "rounded-lg bg-[#DC2626] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#b91c1c] disabled:cursor-not-allowed disabled:opacity-50",
};

const SIZE_CLASS = {
  sm: "max-w-md",
  md: "max-w-xl",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
};

export type DialogBoxSize =
  keyof typeof SIZE_CLASS;

export type DialogBoxProps = {
  open: boolean;

  onClose: () => void;

  eyebrow?: string;

  title: string;

  description?: string;

  children: ReactNode;

  size?: DialogBoxSize;

  footer?: ReactNode;

  confirmLabel?: string;

  cancelLabel?: string;

  onConfirm?: () => void;

  onSubmit?: () => void;

  submitting?: boolean;

  submittingLabel?: string;

  confirmDisabled?: boolean;

  destructive?: boolean;

  closeOnBackdrop?: boolean;

  closeOnEscape?: boolean;
};

export default function DialogBox({
  open,
  onClose,
  eyebrow,
  title,
  description,
  children,
  size = "md",
  footer,
  confirmLabel = "Save",
  cancelLabel = "Cancel",
  onConfirm,
  onSubmit,
  submitting = false,
  submittingLabel = "Saving...",
  confirmDisabled = false,
  destructive = false,
  closeOnBackdrop = true,
  closeOnEscape = true,
}: DialogBoxProps) {
  const panelRef =
    useRef<HTMLDivElement | null>(null);

  const titleId = useId();

  useEffect(() => {
    if (!open || !closeOnEscape) {
      return;
    }

    const handleKeyDown = (
      event: KeyboardEvent
    ) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [open, closeOnEscape, onClose]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow =
      "hidden";

    return () => {
      document.body.style.overflow =
        previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      panelRef.current?.focus();
    }
  }, [open]);

  if (!open) {
    return null;
  }

  const handleSubmit = (
    event: FormEvent
  ) => {
    event.preventDefault();

    onSubmit?.();
  };

  const showConfirm = Boolean(
    onConfirm || onSubmit
  );

  const defaultFooter = (
    <div className="flex flex-wrap justify-end gap-3">
      <button
        type="button"
        onClick={onClose}
        disabled={submitting}
        className={THEME.secondaryButton}
      >
        {cancelLabel}
      </button>

      {showConfirm && (
        <button
          type={
            onSubmit
              ? "submit"
              : "button"
          }
          onClick={
            onSubmit
              ? undefined
              : onConfirm
          }
          disabled={
            submitting ||
            confirmDisabled
          }
          className={
            destructive
              ? THEME.dangerButton
              : THEME.primaryButton
          }
        >
          {submitting ? (
            <span className="flex items-center gap-2">
              <LoadingSpinner size="sm" />

              {submittingLabel}
            </span>
          ) : (
            confirmLabel
          )}
        </button>
      )}
    </div>
  );

  const body = (
    <>

      <div className="flex items-start justify-between gap-4 px-6 pt-6">
        <div>
          {eyebrow && (
            <p className={THEME.eyebrow}>
              {eyebrow}
            </p>
          )}

          <h2
            id={titleId}
            className={THEME.title}
          >
            {title}
          </h2>

          {description && (
            <p
              className={
                THEME.description
              }
            >
              {description}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          aria-label="Close dialog"
          className={THEME.closeButton}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            aria-hidden="true"
            className="h-5 w-5"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        {children}
      </div>

      <div className="border-t border-[#16404D]/10 px-6 py-5">
        {footer ?? defaultFooter}
      </div>
    </>
  );

  return (
    <div
      className={THEME.overlay}
      onClick={
        closeOnBackdrop
          ? onClose
          : undefined
      }
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(event) =>
          event.stopPropagation()
        }
        className={`${THEME.panel} ${SIZE_CLASS[size]} outline-none`}
      >
        {onSubmit ? (
          <form
            onSubmit={handleSubmit}
            className="flex min-h-0 flex-1 flex-col"
          >
            {body}
          </form>
        ) : (
          body
        )}
      </div>
    </div>
  );
}
