export function normalizeEmail(email: string | null | undefined): string {
  if (!email) return "";
  return email.trim().toLowerCase();
}

export function normalizePhone(phone: string | null | undefined): string {
  if (!phone) return "";
  let digits = phone.trim().replace(/\D/g, "");

  if (digits.length > 10 && digits.startsWith("91")) {
    digits = digits.slice(2);
  } else if (digits.length > 10 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  if (digits.length > 10) {
    digits = digits.slice(-10);
  }

  return digits;
}

export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
export const INVALID_INDIAN_MOBILE_MSG = "Enter a valid 10-digit mobile number starting with 6, 7, 8 or 9.";

export function isValidIndianMobile(phone: string | null | undefined): boolean {
  if (!phone) return false;
  return INDIAN_MOBILE_REGEX.test(normalizePhone(phone));
}

export function normalizeIdentifier(input: string | null | undefined): {
  isPhone: boolean;
  value: string;
} {
  if (!input) return { isPhone: false, value: "" };
  const raw = input.trim();
  if (raw.includes("@")) {
    return { isPhone: false, value: normalizeEmail(raw) };
  }
  const cleanPhone = normalizePhone(raw);
  if (cleanPhone.length === 10) {
    return { isPhone: true, value: cleanPhone };
  }
  return { isPhone: false, value: normalizeEmail(raw) };
}
