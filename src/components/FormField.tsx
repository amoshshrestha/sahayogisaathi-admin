import type { ReactNode } from "react";

const THEME = {
  label:
    "mb-2 block text-sm font-medium text-ink",

  asterisk: "ml-0.5 text-[#DC2626]",

  hint: "ml-1 text-xs font-normal text-muted",
};

type LabelProps = {
  label: ReactNode;

  required?: boolean;

  hint?: string;
};

function LabelText({
  label,
  required = false,
  hint,
}: LabelProps) {
  return (
    <>
      {label}

      {required && (
        <>
          <span
            aria-hidden="true"
            className={THEME.asterisk}
          >
            *
          </span>

          <span className="sr-only">
            {" "}
            (required)
          </span>
        </>
      )}

      {hint && (
        <span className={THEME.hint}>
          {hint}
        </span>
      )}
    </>
  );
}

export function FormLabel({
  htmlFor,
  ...props
}: LabelProps & { htmlFor?: string }) {
  return htmlFor ? (
    <label
      htmlFor={htmlFor}
      className={THEME.label}
    >
      <LabelText {...props} />
    </label>
  ) : (
    <p className={THEME.label}>
      <LabelText {...props} />
    </p>
  );
}

type FormFieldProps = LabelProps & {
  className?: string;

  children: ReactNode;
};

export default function FormField({
  className = "",
  children,
  ...props
}: FormFieldProps) {
  return (
    <label className={`block ${className}`}>
      <span className={THEME.label}>
        <LabelText {...props} />
      </span>

      {children}
    </label>
  );
}
