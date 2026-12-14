export interface RegistrationValues {
  name: string;
  phone: string;
  email: string;
}
export type RegistrationErrors = Partial<Record<keyof RegistrationValues, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Nigerian mobile: 080…, +234 80…, 234 80… — spaces and dashes are ignored
const NAME_RE = /^[\p{L}][\p{L}'’-]*(?:\s+[\p{L}][\p{L}'’-]*)+$/u;
const PHONE_RE = /^(?:0(?:70|71|80|81|90|91)\d{8}|\+234(?:70|71|80|81|90|91)\d{8})$/;

export const normalizePhone = (v: string) => v.replace(/[\s().-]/g, "");

export function normalizeRegistration(v: RegistrationValues): RegistrationValues {
  return {
    name: v.name.trim().replace(/\s+/g, " "),
    phone: normalizePhone(v.phone),
    email: v.email.trim().toLowerCase(),
  };
}

export function validateRegistration(v: RegistrationValues): RegistrationErrors {
  const errors: RegistrationErrors = {};
  const value = normalizeRegistration(v);

  if (!value.name) errors.name = "Please enter your full name.";
  else if (value.name.length > 80) errors.name = "Your name must be 80 characters or fewer.";
  else if (!NAME_RE.test(value.name)) errors.name = "Enter your first and last name using letters only.";

  if (!value.phone) errors.phone = "Please enter your phone number.";
  else if (!PHONE_RE.test(value.phone)) errors.phone = "Enter a valid Nigerian phone number.";

  if (!value.email) errors.email = "Please enter your email address.";
  else if (value.email.length > 254 || !EMAIL_RE.test(value.email)) errors.email = "Enter a valid email address.";
  return errors;
}
