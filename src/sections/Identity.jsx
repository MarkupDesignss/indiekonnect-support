import React, { useState } from 'react';
import { api } from '../api.js';
import { Alert, Field, ReadOnlyRows, useAction, savedMessage } from '../components/ui.jsx';

const MAX = 5 * 1024 * 1024;
export default function Identity({ sec, onUpdate }) {
  const [v, setV] = useState({ aadhaar_number: '', pan_number: '' });
  const [files, setFiles] = useState({});
  const [localErr, setLocalErr] = useState('');
  const { busy, error, notice, run } = useAction();
  const ed = (k) => sec[k].editable;
  const any = ['aadhaar_number', 'aadhaar_doc', 'pan_number', 'pan_doc'].some(ed);
  function pick(k) {
    return (e) => {
      const f = e.target.files?.[0];
      setLocalErr('');
      if (f && f.size > MAX) {
        setLocalErr('The file must be smaller than 5 MB.');
        e.target.value = '';
        setFiles((old) => ({ ...old, [k]: undefined }));
        return;
      }
      setFiles((old) => ({ ...old, [k]: f }));
    };
  }
  async function save() {
    const form = new FormData();
    if (ed('aadhaar_number') && v.aadhaar_number) form.append('aadhaar_number', v.aadhaar_number);
    if (ed('pan_number') && v.pan_number) form.append('pan_number', v.pan_number.toUpperCase());
    if (ed('aadhaar_doc') && files.aadhaar_doc) form.append('aadhaar_doc', files.aadhaar_doc);
    if (ed('pan_doc') && files.pan_doc) form.append('pan_doc', files.pan_doc);
    const res = await run(() => api.identity(form), savedMessage);
    if (res) { setFiles({}); onUpdate(res.profile); }
  }
  return (
    <div className="card ik-panel">
      <h2>Aadhaar & PAN</h2>
      <p className="muted">Provide the remaining identity details and upload the requested documents.</p>
      <ReadOnlyRows section={sec} />
      {any && (
        <div className="group">
          {ed('aadhaar_number') && <Field label="Aadhaar number" hint="12 digits"><input inputMode="numeric" maxLength={14} value={v.aadhaar_number} onChange={(e) => setV({ ...v, aadhaar_number: e.target.value })} /></Field>}
          {ed('aadhaar_doc') && <Field label="Aadhaar document" hint="JPG, PNG or PDF · Maximum 5 MB"><input type="file" accept="image/jpeg,image/png,application/pdf" onChange={pick('aadhaar_doc')} /></Field>}
          {ed('pan_number') && <Field label="PAN" hint="Format: ABCDE1234F"><input maxLength={10} style={{ textTransform: 'uppercase' }} value={v.pan_number} onChange={(e) => setV({ ...v, pan_number: e.target.value })} /></Field>}
          {ed('pan_doc') && <Field label="PAN document" hint="JPG, PNG or PDF · Maximum 5 MB"><input type="file" accept="image/jpeg,image/png,application/pdf" onChange={pick('pan_doc')} /></Field>}
          <div className="actions"><button className="primary" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save identity details'}</button></div>
        </div>
      )}
      {!any && <p className="section-complete">All details in this section are saved.</p>}
      <Alert>{localErr || error}</Alert><Alert kind="ok">{notice}</Alert>
    </div>
  );
}
