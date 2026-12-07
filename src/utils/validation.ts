
export type Rule = (
  value: unknown,
  label: string
) => string | undefined;

const isEmpty = (value: unknown) =>
  value === undefined ||
  value === null ||
  (typeof value === "string" &&
    value.trim() === "") ||
  (Array.isArray(value) &&
    value.length === 0);

const asText = (value: unknown) =>
  String(value).trim();

export const required =
  (message?: string): Rule =>
  (value, label) =>
    isEmpty(value)
      ? message ?? `${label} is required.`
      : undefined;

export const minLength =
  (length: number, message?: string): Rule =>
  (value, label) =>
    !isEmpty(value) &&
    asText(value).length < length
      ? message ??
        `${label} must be at least ${length} characters.`
      : undefined;

export const maxLength =
  (length: number, message?: string): Rule =>
  (value, label) =>
    !isEmpty(value) &&
    asText(value).length > length
      ? message ??
        `${label} must be at most ${length} characters.`
      : undefined;

export const pattern =
  (regex: RegExp, message: string): Rule =>
  (value) =>
    !isEmpty(value) &&
    !regex.test(asText(value))
      ? message
      : undefined;

const EMAIL_REGEX =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PHONE_REGEX = /^\+?[\d\s\-()]+$/;

export const email =
  (message?: string): Rule =>
  (value, label) =>
    !isEmpty(value) &&
    !EMAIL_REGEX.test(asText(value))
      ? message ??
        `${label} must be a valid email address.`
      : undefined;

export const phone =
  (message?: string): Rule =>
  (value, label) => {
    if (isEmpty(value)) {
      return undefined;
    }

    const text = asText(value);

    const digits = text.replace(/\D/g, "");

    return !PHONE_REGEX.test(text) ||
      digits.length < 7 ||
      digits.length > 15
      ? message ??
          `${label} must be a valid phone number.`
      : undefined;
  };

export const url =
  (message?: string): Rule =>
  (value, label) => {
    if (isEmpty(value)) {
      return undefined;
    }

    try {
      const parsed = new URL(asText(value));

      if (
        parsed.protocol === "http:" ||
        parsed.protocol === "https:"
      ) {
        return undefined;
      }
    } catch {
    }

    return (
      message ??
      `${label} must be a valid URL.`
    );
  };

type NumberOptions = {
  min?: number;
  max?: number;
  integer?: boolean;
};

export const number =
  (
    { min, max, integer }: NumberOptions = {},
    message?: string
  ): Rule =>
  (value, label) => {
    if (isEmpty(value)) {
      return undefined;
    }

    const parsed = Number(value);

    if (!Number.isFinite(parsed)) {
      return (
        message ??
        `${label} must be a number.`
      );
    }

    if (
      integer &&
      !Number.isInteger(parsed)
    ) {
      return (
        message ??
        `${label} must be a whole number.`
      );
    }

    if (min !== undefined && parsed < min) {
      return (
        message ??
        `${label} must be at least ${min}.`
      );
    }

    if (max !== undefined && parsed > max) {
      return (
        message ??
        `${label} must be at most ${max}.`
      );
    }

    return undefined;
  };

export const IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

type ImageOptions = {
  types?: string[];
  maxSizeMB?: number;
};

export const validImage =
  ({
    types = IMAGE_TYPES,
    maxSizeMB = 5,
  }: ImageOptions = {}): Rule =>
  (value) => {
    if (!(value instanceof File)) {
      return undefined;
    }

    if (!types.includes(value.type)) {
      return "Please upload a JPG, PNG or WebP image.";
    }

    if (
      value.size >
      maxSizeMB * 1024 * 1024
    ) {
      return `Image must be smaller than ${maxSizeMB} MB.`;
    }

    return undefined;
  };

export const validateField = (
  value: unknown,
  label: string,
  rules: Rule[]
) => {
  for (const rule of rules) {
    const message = rule(value, label);

    if (message) {
      return message;
    }
  }

  return undefined;
};

export type Schema<T> = Partial<
  Record<keyof T, [string, Rule[]]>
>;

export const validate = <T extends object>(
  values: T,
  schema: Schema<T>
) => {
  for (const key of Object.keys(
    schema
  ) as (keyof T)[]) {
    const [label, rules] = schema[key]!;

    const message = validateField(
      values[key],
      label,
      rules
    );

    if (message) {
      return message;
    }
  }

  return undefined;
};
