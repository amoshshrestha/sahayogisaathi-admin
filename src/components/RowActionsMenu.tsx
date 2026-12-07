import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { createPortal } from "react-dom";

export type RowActionTone =
  | "default"
  | "success"
  | "danger";

export type RowAction = {
  key: string;

  label: string;

  onSelect: () => void;

  icon?: ReactNode;

  tone?: RowActionTone;

  disabled?: boolean;

  dividerBefore?: boolean;
};

export type RowActionsMenuProps = {
  actions: RowAction[];

  busy?: boolean;

  label?: string;

  className?: string;
};

const TONE: Record<
  RowActionTone,
  string
> = {
  default:
    "text-ink hover:bg-soft",

  success:
    "text-green-700 hover:bg-green-50",

  danger: "text-red-600 hover:bg-red-50",
};

const MENU_WIDTH = 176;

const GAP = 8;

const EDGE = 12;

export default function RowActionsMenu({
  actions,
  busy = false,
  label = "Row actions",
  className = "",
}: RowActionsMenuProps) {
  const [open, setOpen] =
    useState(false);

  const [position, setPosition] =
    useState<{
      top: number;
      left: number;
    } | null>(null);

  const triggerRef =
    useRef<HTMLButtonElement | null>(
      null
    );

  const menuRef =
    useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    if (!open) {
      setPosition(null);
      return;
    }

    const trigger = triggerRef.current;

    const menu = menuRef.current;

    if (!trigger || !menu) {
      return;
    }

    const rect =
      trigger.getBoundingClientRect();

    const height = menu.offsetHeight;

    const below = rect.bottom + GAP;

    const fitsBelow =
      below + height <=
      window.innerHeight - EDGE;

    const top = fitsBelow
      ? below
      : Math.max(
          EDGE,
          rect.top - GAP - height
        );

    const left = Math.min(
      Math.max(
        EDGE,
        rect.right - MENU_WIDTH
      ),
      window.innerWidth -
        MENU_WIDTH -
        EDGE
    );

    setPosition({ top, left });
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handlePointerDown = (
      event: MouseEvent
    ) => {
      const target =
        event.target as Node;

      if (
        triggerRef.current?.contains(
          target
        ) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }

      setOpen(false);
    };

    const handleKeyDown = (
      event: KeyboardEvent
    ) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    const close = () => setOpen(false);

    document.addEventListener(
      "mousedown",
      handlePointerDown
    );

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    window.addEventListener(
      "resize",
      close
    );

    window.addEventListener(
      "scroll",
      close,
      true
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handlePointerDown
      );

      document.removeEventListener(
        "keydown",
        handleKeyDown
      );

      window.removeEventListener(
        "resize",
        close
      );

      window.removeEventListener(
        "scroll",
        close,
        true
      );
    };
  }, [open]);

  if (actions.length === 0) {
    return null;
  }

  return (
    <div
      className={`inline-flex ${className}`}
      onClick={(event) =>
        event.stopPropagation()
      }
    >
      <button
        ref={triggerRef}
        type="button"
        disabled={busy}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() =>
          setOpen(
            (previous) => !previous
          )
        }
        className={`flex h-9 w-9 items-center justify-center rounded-full border text-[#16404D] transition disabled:cursor-not-allowed disabled:opacity-50 ${
          open
            ? "border-[#16404D] bg-blush"
            : "border-[#16404D]/20 bg-soft hover:border-[#16404D] hover:bg-blush"
        } ${busy ? "animate-pulse" : ""}`}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="currentColor"
          aria-hidden="true"
        >
          <circle cx="8" cy="3" r="1.5" />

          <circle cx="8" cy="8" r="1.5" />

          <circle
            cx="8"
            cy="13"
            r="1.5"
          />
        </svg>
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            onClick={(event) =>
              event.stopPropagation()
            }
            style={{
              top: position?.top ?? 0,
              left: position?.left ?? 0,

              visibility: position
                ? "visible"
                : "hidden",
            }}
            className="fixed z-[60] w-44 overflow-hidden rounded-2xl border border-[#16404D]/10 bg-surface py-2 shadow-xl"
          >
            {actions.map((action) => (
              <div key={action.key}>
                {action.dividerBefore && (
                  <div className="my-1 border-t border-[#16404D]/10" />
                )}

                <button
                  type="button"
                  role="menuitem"
                  disabled={
                    action.disabled
                  }
                  onClick={() => {
                    setOpen(false);
                    action.onSelect();
                  }}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left text-xs transition disabled:cursor-not-allowed disabled:opacity-40 ${
                    TONE[
                      action.tone ??
                        "default"
                    ]
                  }`}
                >
                  {action.icon && (
                    <span className="w-4 shrink-0 text-center">
                      {action.icon}
                    </span>
                  )}

                  <span>
                    {action.label}
                  </span>
                </button>
              </div>
            ))}
          </div>,
          document.body
        )}
    </div>
  );
}
