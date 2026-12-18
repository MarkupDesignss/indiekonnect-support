import React, { useState } from 'react';
import { api } from '../api.js';
import { Alert, Field, ReadOnlyRows, useAction, savedMessage } from '../components/ui.jsx';

export default function Location({ sec, onUpdate }) {
  const [v, setV] = useState({ latitude: '', longitude: '', city: '', state: '', pincode: '' });
  const [consent, setConsent] = useState(false);
  const [geoErr, setGeoErr] = useState('');
  const { busy, error, notice, run } = useAction();
  const ed = (k) => sec[k].editable;
  const any = Object.keys(sec).some(ed);
  const set = (k) => (e) => setV((old) => ({ ...old, [k]: e.target.value }));
  const val = (k) => (sec[k].filled ? sec[k].value : v[k]);

  function locate() {
    setGeoErr('');
    if (!navigator.geolocation) { setGeoErr('Your browser does not support location access. Please enter your location manually.'); return; }
    navigator.geolocation.getCurrentPosition(
      (p) => setV((old) => ({ ...old, latitude: p.coords.latitude.toFixed(6), longitude: p.coords.longitude.toFixed(6) })),
      () => setGeoErr('Location permission was not granted. Please enter your location manually.'),
    );
  }
  async function save() {
    if (!consent) return;
    const payload = { latitude: val('latitude'), longitude: val('longitude'), city: val('city'), state: val('state'), pincode: val('pincode'), location_consent: true };
    const res = await run(() => api.location(payload), savedMessage);
    if (res) onUpdate(res.profile);
  }
  return (
    <div className="card ik-panel">
      <h2>Location</h2>
      <p className="muted">Provide your location details or use your device's current location.</p>
      <ReadOnlyRows section={sec} />
      {any && (
        <div className="group">
          {(ed('latitude') || ed('longitude')) && (
            <>
              <div className="actions"><button onClick={locate}>Use my current location</button></div>
              <div className="row2">
                <Field label="Latitude"><input value={val('latitude') ?? ''} readOnly={!ed('latitude')} onChange={set('latitude')} /></Field>
                <Field label="Longitude"><input value={val('longitude') ?? ''} readOnly={!ed('longitude')} onChange={set('longitude')} /></Field>
              </div>
            </>
          )}
          <div className="row2">
            {ed('city') && <Field label="City"><input value={v.city} onChange={set('city')} /></Field>}
            {ed('state') && <Field label="State"><input value={v.state} onChange={set('state')} /></Field>}
          </div>
          {ed('pincode') && <Field label="Pincode"><input inputMode="numeric" maxLength={6} value={v.pincode} onChange={set('pincode')} /></Field>}
          <label className="check"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span>I consent to the use of my location information.</span></label>
          <div className="actions"><button className="primary" disabled={busy || !consent} onClick={save}>{busy ? 'Saving…' : 'Save location'}</button></div>
        </div>
      )}
      {!any && <p className="section-complete">All details in this section are saved.</p>}
      <Alert kind="warn">{geoErr}</Alert><Alert>{error}</Alert><Alert kind="ok">{notice}</Alert>
    </div>
  );
}
