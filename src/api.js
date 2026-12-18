const BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');
const LOGO_URL = import.meta.env.VITE_LOGO_API_URL || 'https://www.indiekonnect.com/backend/api/logo';
const KEY = 'mp_token';

export const getToken = () => sessionStorage.getItem(KEY);
export const setToken = (t) => (t ? sessionStorage.setItem(KEY, t) : sessionStorage.removeItem(KEY));

export class ApiError extends Error {
  constructor(code, status, data) {
    super(code);
    this.code = code;
    this.status = status;
    this.data = data;
  }
}

async function call(path, { method = 'GET', json, form } = {}) {
  const headers = { Accept: 'application/json' };
  const token = getToken();
  if (token) headers['X-Member-Token'] = token;
  let body;
  if (json) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(json);
  } else if (form) {
    body = form;
  }
  let res;
  try {
    res = await fetch(`${BASE}/member-profile/${path}`, { method, headers, body });
  } catch {
    throw new ApiError('NETWORK', 0, null);
  }
  let data = null;
  try { data = await res.json(); } catch { /* non-JSON */ }
  if (res.status === 401) {
    setToken(null);
    window.dispatchEvent(new Event('mp-expired'));
  }
  if (!res.ok || !data || data.status === false) {
    throw new ApiError(data?.code || 'UNAVAILABLE', res.status, data);
  }
  return data;
}

export const api = {
  // Public logo API: never send the member token to this endpoint.
  getLogo: async (signal) => {
    const res = await fetch(LOGO_URL, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'omit',
      signal,
    });
    if (!res.ok) throw new Error('Logo is unavailable.');
    const data = await res.json();
    if (data?.success !== true || typeof data?.data?.logo !== 'string' || !data.data.logo.trim()) {
      throw new Error('Logo is unavailable.');
    }
    const url = new URL(data.data.logo.trim(), new URL(LOGO_URL, window.location.origin));
    if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Invalid logo URL.');
    return { ...data, data: { ...data.data, logo: url.href } };
  },
  start: (ba_id, channel) => call('start', { method: 'POST', json: { ba_id, ...(channel ? { channel } : {}) } }),
  verify: (session_id, otp) => call('verify', { method: 'POST', json: { session_id, otp } }),
  status: () => call('status'),
  personal: (p) => call('personal', { method: 'POST', json: p }),
  contactOtp: (field, value) => call('contact/otp', { method: 'POST', json: { field, value } }),
  contactVerify: (field, otp) => call('contact/verify', { method: 'POST', json: { field, otp } }),
  identity: (form) => call('identity', { method: 'POST', form }),
  bank: (p) => call('bank', { method: 'POST', json: p }),
  location: (p) => call('location', { method: 'POST', json: p }),
  review: () => call('review'),
  submit: (p) => call('submit', { method: 'POST', json: p }),
};

const MESSAGES = {
  NETWORK: 'Unable to connect to the server. Check your internet connection and try again.',
  UNAVAILABLE: 'Service is temporarily unavailable. Please try again later.',
  PORTAL_DISABLED: 'The member profile portal is currently closed.',
  SESSION_EXPIRED: 'Your session has expired. Please sign in again using your BA ID.',
  TOO_MANY_REQUESTS: 'Too many requests. Please wait before trying again.',
  NO_CONTACT_ON_FILE: 'No mobile number or email is registered with this BA ID. Please contact support.',
  CHANNEL_NOT_ON_FILE: 'This contact option is not registered with your account.',
  OTP_DELIVERY_FAILED: 'Unable to send the OTP. Please try again later.',
  INVALID_OR_EXPIRED_OTP: 'The OTP is incorrect or has expired.',
  ATTEMPTS_EXHAUSTED: 'Too many incorrect attempts. Please request a new OTP.',
  PROFILE_LOCKED: 'Your profile is closed or under review and cannot be edited.',
  ACCOUNT_RESTRICTED: 'Your account is restricted. Please contact support.',
  REVIEW_IN_PROGRESS: 'Your application is already under review.',
  FIELD_ALREADY_SET: 'This information has already been saved and cannot be changed.',
  DUPLICATE_PHONE: 'This mobile number is already linked to another account.',
  DUPLICATE_EMAIL: 'This email address is already linked to another account.',
  DUPLICATE_AADHAAR: 'This Aadhaar is already linked to another account. Please contact support.',
  DUPLICATE_PAN: 'This PAN is already linked to another account. Please contact support.',
  DUPLICATE_BANK: 'This bank account is already linked to another account. Please contact support.',
  OWN_AADHAAR_MISMATCH: 'This Aadhaar does not match your existing record.',
  OWN_PAN_MISMATCH: 'This PAN does not match your existing record.',
  INVALID_AADHAAR: 'Enter a valid 12-digit Aadhaar number.',
  INVALID_PAN: 'Enter a valid PAN (format: ABCDE1234F).',
  INVALID_PHONE: 'Enter a valid 10-digit Indian mobile number.',
  INVALID_EMAIL: 'Enter a valid email address.',
  INVALID_BANK: 'The bank account number or IFSC is invalid.',
  CHECK_UNAVAILABLE: 'Duplicate verification is temporarily unavailable. Please try again later.',
  BUSY: 'The system is busy. Please try again.',
  NOTHING_TO_SAVE: 'Enter the information you want to save.',
  PROFILE_INCOMPLETE: 'Some required profile details are still missing.',
  REVIEW_REQUIRED: 'Your existing records require review. Please contact support.',
  VALIDATION_FAILED: 'Please check the information entered and try again.',
};

export function errorText(e) {
  if (!(e instanceof ApiError)) return MESSAGES.UNAVAILABLE;
  if (e.code === 'VALIDATION_FAILED') return MESSAGES.VALIDATION_FAILED;
  return MESSAGES[e.code] || (e.status === 401 ? MESSAGES.SESSION_EXPIRED : MESSAGES.UNAVAILABLE);
}
