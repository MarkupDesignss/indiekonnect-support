import React, { useState } from 'react';
import { api } from '../api.js';
import { Alert, Field, ReadOnlyRows, useAction, savedMessage } from '../components/ui.jsx';

export default function Bank({ sec, onUpdate }) {
  const [v, setV] = useState({ account: '', account_confirmation: '', ifsc: '', bank_name: '', branch_name: '', account_type: 'savings' });
  const { busy, error, notice, run } = useAction();
  const ed = (k) => sec[k].editable;
  const any = Object.keys(sec).some(ed);
  const set = (k) => (e) => setV((old) => ({ ...old, [k]: e.target.value }));
  const val = (k, formKey) => (sec[k].filled ? sec[k].value : v[formKey]);

  async function save() {
    const payload = {
      ifsc: String(val('bank_ifsc', 'ifsc') || '').toUpperCase(),
      bank_name: val('bank_name', 'bank_name'), branch_name: val('branch_name', 'branch_name'),
      account_type: val('account_type', 'account_type'),
    };
    if (ed('bank_account')) { payload.account = v.account; payload.account_confirmation = v.account_confirmation; }
    const res = await run(() => api.bank(payload), savedMessage);
    if (res) { setV((old) => ({ ...old, account: '', account_confirmation: '' })); onUpdate(res.profile); }
  }
  return (
    <div className="card ik-panel">
      <h2>Bank details</h2>
      <p className="muted">Complete the bank account information associated with your member profile.</p>
      <ReadOnlyRows section={sec} />
      {any && (
        <div className="group">
          {ed('bank_account') && (
            <div className="row2">
              <Field label="Account number"><input inputMode="numeric" autoComplete="off" value={v.account} onChange={set('account')} /></Field>
              <Field label="Confirm account number"><input inputMode="numeric" autoComplete="off" value={v.account_confirmation} onChange={set('account_confirmation')} /></Field>
            </div>
          )}
          {ed('bank_ifsc') && <Field label="IFSC"><input maxLength={11} style={{ textTransform: 'uppercase' }} value={v.ifsc} onChange={set('ifsc')} /></Field>}
          <div className="row2">
            {ed('bank_name') && <Field label="Bank name"><input value={v.bank_name} onChange={set('bank_name')} /></Field>}
            {ed('branch_name') && <Field label="Branch"><input value={v.branch_name} onChange={set('branch_name')} /></Field>}
          </div>
          {ed('account_type') && <Field label="Account type"><select value={v.account_type} onChange={set('account_type')}><option value="savings">Savings</option><option value="current">Current</option></select></Field>}
          <p className="muted">The account holder name will be taken from your registered name.</p>
          <div className="actions"><button className="primary" disabled={busy} onClick={save}>{busy ? 'Checking & saving…' : 'Save bank details'}</button></div>
        </div>
      )}
      {!any && <p className="section-complete">All details in this section are saved.</p>}
      <Alert>{error}</Alert><Alert kind="ok">{notice}</Alert>
    </div>
  );
}
