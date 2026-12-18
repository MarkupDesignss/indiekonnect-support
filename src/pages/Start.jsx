import React, { useState } from 'react';
import { api, setToken } from '../api.js';
import { Alert, Field, useAction } from '../components/ui.jsx';

export default function Start({ onLoggedIn }) {
  const [ba, setBa] = useState('');
  const [step, setStep] = useState('ba');
  const [channels, setChannels] = useState([]);
  const [sid, setSid] = useState('');
  const [chosen, setChosen] = useState(undefined);
  const [hint, setHint] = useState('');
  const [otp, setOtp] = useState('');
  const { busy, error, notice, run, setNotice, setError } = useAction();

  async function start(channel) {
    setChosen(channel);
    const res = await run(() => api.start(ba.trim(), channel));
    if (!res) return;
    if (res.needs_channel) { setChannels(res.channels); setStep('channel'); return; }
    setSid(res.session_id); setHint(res.hint || ''); setStep('otp'); setOtp('');
    setNotice(res.hint ? `OTP sent to ${res.hint}.` : 'If the BA ID is eligible, an OTP has been sent to your registered contact.');
  }
  async function verify() {
    const res = await run(() => api.verify(sid, otp));
    if (res) { setToken(res.token); onLoggedIn(res.profile); }
  }
  function back() {
    setStep('ba'); setNotice(''); setError(''); setOtp(''); setSid(''); setHint('');
  }

  return (
    <div className="signin-layout">
      <div className="signin-intro">
        <p className="eyebrow">Existing BA members</p>
        <h1>Complete your<br className="desktop-break" /> member profile</h1>
        <p>Verify your registered account, update your pending details and submit your profile for review.</p>
        <div className="signin-steps">
          <div><span>1</span><div><strong>Verify your BA ID</strong><small>Sign in using a one-time password.</small></div></div>
          <div><span>2</span><div><strong>Complete your details</strong><small>Personal, contact, identity, bank and location.</small></div></div>
          <div><span>3</span><div><strong>Review and submit</strong><small>Confirm the information in your application.</small></div></div>
        </div>
      </div>
      <div className="card ik-panel narrow signin-card">
        <h2>{step === 'ba' ? 'Verify your BA account' : step === 'channel' ? 'Choose a contact method' : 'Enter verification code'}</h2>
        <p className="muted">
          {step === 'ba' ? 'Enter your BA ID to receive an OTP on your registered mobile or email.' :
            step === 'channel' ? 'Choose where you would like to receive your OTP.' :
            hint ? `Enter the 6-digit OTP sent to ${hint}.` : 'Enter the 6-digit OTP sent to your registered contact.'}
        </p>
        {step === 'ba' && (
          <form onSubmit={(e) => { e.preventDefault(); if (!busy && ba.trim()) start(); }}>
            <Field label="BA ID"><input value={ba} placeholder="AIA1234567" autoFocus autoComplete="off" onChange={(e) => setBa(e.target.value.toUpperCase())} /></Field>
            <div className="actions"><button type="submit" className="primary full" disabled={busy || !ba.trim()}>{busy ? 'Please wait…' : 'Send OTP'}</button></div>
          </form>
        )}
        {step === 'channel' && (
          <div className="channel-list">
            {channels.map((c) => (
              <button key={c.channel} className="channel-button" disabled={busy} onClick={() => start(c.channel)}>
                <span><strong>{c.channel === 'phone' ? 'Mobile number' : 'Email address'}</strong><small>{c.hint}</small></span><span aria-hidden="true">→</span>
              </button>
            ))}
            <button className="link" disabled={busy} onClick={back}>Change BA ID</button>
          </div>
        )}
        {step === 'otp' && (
          <form onSubmit={(e) => { e.preventDefault(); if (!busy && otp.length === 6) verify(); }}>
            <Field label="6-digit OTP"><input className="otp-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus value={otp} placeholder="000000" onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} /></Field>
            <div className="actions"><button type="submit" className="primary full" disabled={busy || otp.length !== 6}>{busy ? 'Verifying…' : 'Verify OTP'}</button></div>
            <div className="actions split"><button type="button" className="link" disabled={busy} onClick={back}>Back</button><button type="button" className="link" disabled={busy} onClick={() => start(chosen)}>Resend OTP</button></div>
          </form>
        )}
        <Alert>{error}</Alert><Alert kind="ok">{notice}</Alert>
      </div>
    </div>
  );
}
