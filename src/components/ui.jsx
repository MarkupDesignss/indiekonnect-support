import React, { useId, useRef, useState } from 'react';
import { errorText } from '../api.js';

export const LABELS = {
  title: 'Title', full_name: 'Full name', date_of_birth: 'Date of birth',
  phone: 'Mobile number', email: 'Email address', phone_verified: 'Mobile verification',
  email_verified: 'Email verification', aadhaar_number: 'Aadhaar number',
  aadhaar_doc: 'Aadhaar document', pan_number: 'PAN', pan_doc: 'PAN document',
  bank_account: 'Account number', bank_ifsc: 'IFSC', bank_name: 'Bank name',
  branch_name: 'Branch', account_type: 'Account type', account_holder: 'Account holder',
  latitude: 'Latitude', longitude: 'Longitude', city: 'City', state: 'State', pincode: 'Pincode',
  location_consent: 'Location consent', accept_terms: 'Terms and Conditions',
  accept_agreement: 'Distributor Agreement', accept_code_of_conduct: 'Code of Conduct',
  confirm_details: 'Details confirmed',
};
export const labelOf = (key) => LABELS[key] || String(key).replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
export function displayValue(value) {
  if (value === true || value == null || value === '') return 'Saved';
  if (value === false) return 'No';
  if (typeof value === 'object') return 'Saved';
  return String(value);
}
export function Alert({ kind = 'err', children }) {
  if (!children) return null;
  return <div className={`alert ${kind}`} role={kind === 'err' ? 'alert' : 'status'}>{children}</div>;
}
export function Field({ label, hint, children }) {
  const id = useId();
  const hintId = id + '-hint';
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {React.isValidElement(children) ? React.cloneElement(children, { id, ...(hint ? { 'aria-describedby': hintId } : {}) }) : children}
      {hint && <small id={hintId} className="field-hint">{hint}</small>}
    </div>
  );
}
export function ReadOnlyRows({ section }) {
  const entries = Object.entries(section).filter(([, field]) => field?.filled);
  if (!entries.length) return null;
  return (
    <div className="saved-rows">
      {entries.map(([key, field]) => (
        <div key={key} className="ro">
          <span className="k">{labelOf(key)}{!field.editable && <span className="lock">Read only</span>}</span>
          <span className="v">{displayValue(field.value)}</span>
        </div>
      ))}
    </div>
  );
}
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const running = useRef(false);
  async function run(action, success) {
    if (running.current) return null;
    running.current = true;
    setBusy(true); setError(''); setNotice('');
    try {
      const result = await action();
      if (success) setNotice(typeof success === 'function' ? success(result) : success);
      return result;
    } catch (e) {
      setError(errorText(e));
      return null;
    } finally {
      running.current = false;
      setBusy(false);
    }
  }
  return { busy, error, notice, run, setNotice, setError };
}
export const savedMessage = () => 'Your details have been saved successfully.';
