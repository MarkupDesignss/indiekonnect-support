import React, { useState } from 'react';
import { api } from '../api.js';
import { Alert, labelOf, displayValue, useAction } from '../components/ui.jsx';

const DECL = [
  ['accept_terms', 'I agree to the Terms and Conditions.'],
  ['accept_agreement', 'I agree to the Distributor Agreement.'],
  ['accept_code_of_conduct', 'I agree to the Code of Conduct.'],
  ['location_consent', 'I consent to the use of my location information.'],
  ['confirm_details', 'I have reviewed all the information provided and confirm that it is accurate.'],
];
const SECTION_NAMES = {
  personal: 'Personal details', contact: 'Contact details', identity: 'Aadhaar & PAN',
  bank: 'Bank details', location: 'Location',
};
export default function Review({ profile, onUpdate, onGo, onDone }) {
  const [ok, setOk] = useState({});
  const { busy, error, run } = useAction();
  const missing = profile.missing.filter((k) => !k.startsWith('accept_'));
  const all = DECL.every(([k]) => ok[k]);

  async function submit() {
    if (!all || missing.length) return;
    const payload = Object.fromEntries(DECL.map(([k]) => [k, true]));
    const res = await run(() => api.submit(payload));
    if (res) { onUpdate(res.profile); onDone(res.result); }
  }
  const secOf = (k) => Object.entries(profile.sections).find(([, s]) => k in s)?.[0];
  return (
    <div className="card ik-panel">
      <h2>Review & submit</h2>
      <p className="muted">Review your details carefully before confirming your application.</p>
      {Object.entries(profile.sections).filter(([n]) => n !== 'terms').map(([name, s]) => (
        <div key={name} className="group review-group">
          <h3>{SECTION_NAMES[name] || labelOf(name)}</h3>
          {Object.entries(s).map(([k, f]) => (
            <div className="ro" key={k}>
              <span className="k">{labelOf(k)}</span>
              <span className="v">{f.filled ? displayValue(f.value ?? 'Yes') : <button className="link" onClick={() => onGo(secOf(k))}>Missing · Complete</button>}</span>
            </div>
          ))}
        </div>
      ))}
      {missing.length > 0 ? (
        <Alert kind="warn">Complete the {missing.length} remaining detail(s) before submitting. Select a missing field above to open its section.</Alert>
      ) : (
        <div className="group declarations">
          <h3>Declarations</h3>
          {DECL.map(([k, text]) => (
            <label className="check" key={k}><input type="checkbox" checked={!!ok[k]} onChange={(e) => setOk((old) => ({ ...old, [k]: e.target.checked }))} /><span>{text}</span></label>
          ))}
          <div className="actions"><button className="primary" disabled={busy || !all} onClick={submit}>{busy ? 'Submitting…' : 'Submit application'}</button></div>
        </div>
      )}
      <Alert>{error}</Alert>
    </div>
  );
}
