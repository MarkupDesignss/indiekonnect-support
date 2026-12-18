import React, { useState } from 'react';
import { api } from '../api.js';
import { Alert, Field, LABELS, useAction } from '../components/ui.jsx';

function Item({ field, sec, onUpdate }) {
  const filled = sec[field].filled;
  const verified = sec[field + '_verified'].filled;
  const [value, setValue] = useState('');
  const [otp, setOtp] = useState('');
  const [sent, setSent] = useState(false);
  const { busy, error, notice, run, setNotice, setError } = useAction();
  const label = LABELS[field];

  if (filled && verified) return <div className="ro contact-saved"><span className="k">{label}<span className="lock">Verified · Read only</span></span><span className="v">{sec[field].value}</span></div>;

  async function send() {
    const res = await run(() => api.contactOtp(field, value), 'Your OTP has been sent.');
    if (res) setSent(true);
  }
  async function verify() {
    const res = await run(() => api.contactVerify(field, otp), `${label} has been verified successfully.`);
    if (res) { setSent(false); setOtp(''); onUpdate(res.profile); }
  }
  return (
    <div className="group contact-item">
      <h3>{label}</h3>
      {filled && <p className="muted">On record: {sec[field].value} · Verification pending</p>}
      <Field label={filled ? 'Re-enter the complete contact information to verify' : `Enter your new ${label.toLowerCase()}`} hint={field === 'phone' ? '10-digit Indian mobile number' : undefined}>
        <input type={field === 'email' ? 'email' : 'tel'} value={value} disabled={sent} onChange={(e) => setValue(e.target.value)} />
      </Field>
      {!sent ? (
        <div className="actions"><button className="primary" disabled={busy || !value} onClick={send}>{busy ? 'Sending…' : 'Send OTP'}</button></div>
      ) : (
        <>
          <Field label="6-digit OTP"><input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} /></Field>
          <div className="actions">
            <button className="primary" disabled={busy || otp.length !== 6} onClick={verify}>{busy ? 'Verifying…' : 'Verify OTP'}</button>
            <button className="link" disabled={busy} onClick={() => { setSent(false); setOtp(''); setNotice(''); setError(''); }}>Change / resend</button>
          </div>
        </>
      )}
      <Alert>{error}</Alert><Alert kind="ok">{notice}</Alert>
    </div>
  );
}
export default function Contact({ sec, onUpdate }) {
  return <div className="card ik-panel"><h2>Contact details</h2><p className="muted">Verify your registered mobile number and email address.</p><Item field="phone" sec={sec} onUpdate={onUpdate} /><Item field="email" sec={sec} onUpdate={onUpdate} /></div>;
}
