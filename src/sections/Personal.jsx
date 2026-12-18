import React, { useState } from 'react';
import { api } from '../api.js';
import { Alert, Field, ReadOnlyRows, useAction, savedMessage } from '../components/ui.jsx';

const TITLES = ['Mr.', 'Mrs.', 'Ms.', 'Dr.', 'Smt.', 'Sri.', 'Kumari'];
export default function Personal({ sec, onUpdate }) {
  const [v, setV] = useState({ title: '', full_name: '', date_of_birth: '' });
  const { busy, error, notice, run } = useAction();
  const editable = Object.keys(sec).filter((k) => sec[k].editable);
  const set = (k) => (e) => setV((old) => ({ ...old, [k]: e.target.value }));
  async function save() {
    const payload = {};
    editable.forEach((k) => { if (v[k]) payload[k] = v[k]; });
    const res = await run(() => api.personal(payload), savedMessage);
    if (res) onUpdate(res.profile);
  }
  const maxDob = new Date(Date.now() - 18 * 365.25 * 864e5).toISOString().slice(0, 10);
  return (
    <div className="card ik-panel">
      <h2>Personal details</h2>
      <p className="muted">Enter your name and date of birth as shown on your identity documents.</p>
      <ReadOnlyRows section={sec} />
      {editable.length > 0 && (
        <div className="group">
          {sec.title.editable && <Field label="Title"><select value={v.title} onChange={set('title')}><option value="">Select a title</option>{TITLES.map((t) => <option key={t}>{t}</option>)}</select></Field>}
          {sec.full_name.editable && <Field label="Full name (as per Aadhaar/PAN)"><input value={v.full_name} onChange={set('full_name')} /></Field>}
          {sec.date_of_birth.editable && <Field label="Date of birth" hint="You must be at least 18 years old."><input type="date" max={maxDob} value={v.date_of_birth} onChange={set('date_of_birth')} /></Field>}
          <div className="actions"><button className="primary" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save details'}</button></div>
        </div>
      )}
      {editable.length === 0 && <p className="section-complete">All details in this section are saved.</p>}
      <Alert>{error}</Alert><Alert kind="ok">{notice}</Alert>
    </div>
  );
}
