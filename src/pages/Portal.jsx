import React, { useMemo, useState } from 'react';
import Personal from '../sections/Personal.jsx';
import Contact from '../sections/Contact.jsx';
import Identity from '../sections/Identity.jsx';
import Bank from '../sections/Bank.jsx';
import Location from '../sections/Location.jsx';
import Review from '../sections/Review.jsx';
import { Alert } from '../components/ui.jsx';

const NAV = [
  ['personal', 'Personal details', Personal],
  ['contact', 'Contact details', Contact],
  ['identity', 'Aadhaar & PAN', Identity],
  ['bank', 'Bank details', Bank],
  ['location', 'Location', Location],
];

export default function Portal({ profile, onUpdate, onDone }) {
  const firstPending = NAV.find(([k]) => Object.values(profile.sections[k] || {}).some((f) => !f.filled))?.[0] || 'review';
  const [active, setActive] = useState(firstPending);

  const stats = useMemo(() => {
    const out = {};
    let total = 0, done = 0;
    NAV.forEach(([k]) => {
      const fs = Object.values(profile.sections[k] || {});
      const pending = fs.filter((f) => !f.filled).length;
      out[k] = pending;
      total += fs.length; done += fs.length - pending;
    });
    return { out, pct: total ? Math.round((done / total) * 100) : 0 };
  }, [profile]);
  const Current = NAV.find(([k]) => k === active)?.[2];
  const go = (k) => {
    if (NAV.some(([key]) => key === k) || k === 'review') setActive(k);
  };
  return (
    <>
      <div className="page-heading">
        <div><h1>Complete your profile</h1><p className="muted">Review your existing information and fill in the remaining details.</p></div>
        <div className="status-summary">
          <div><span>KYC status</span><strong>{String(profile.kyc_status || 'Not available').replace(/_/g, ' ')}</strong></div>
          <div><span>Application</span><strong>{String(profile.application_status || 'Not available').replace(/_/g, ' ')}</strong></div>
        </div>
      </div>
      {profile.blocked && <Alert kind="warn">Your profile is currently locked for editing. Please contact support.</Alert>}
      <div className="layout">
        <aside className="card nav">
          <div className="completion">
            <div className="completion-title"><span>Profile completion</span><strong>{stats.pct}%</strong></div>
            <div className="progress" role="progressbar" aria-label="Profile completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={stats.pct}><div style={{ width: `${stats.pct}%` }} /></div>
          </div>
          <nav aria-label="Profile sections">
            {NAV.map(([k, label], i) => (
              <button key={k} className={active === k ? 'active' : ''} aria-current={active === k ? 'step' : undefined} onClick={() => go(k)}>
                <span className="nav-name"><span className={`step-number ${stats.out[k] === 0 ? 'complete' : ''}`}>{stats.out[k] === 0 ? '✓' : i + 1}</span>{label}</span>
                <span className={`badge ${stats.out[k] === 0 ? 'done' : ''}`}>{stats.out[k] === 0 ? 'Done' : `${stats.out[k]} left`}</span>
              </button>
            ))}
            <button className={active === 'review' ? 'active' : ''} aria-current={active === 'review' ? 'step' : undefined} onClick={() => go('review')}><span className="nav-name"><span className="step-number">6</span>Review & submit</span><span aria-hidden="true">→</span></button>
          </nav>
        </aside>
        <div className="content-panel">
          {Current && <Current key={active} sec={profile.sections[active]} onUpdate={onUpdate} />}
          {active === 'review' && <Review profile={profile} onUpdate={onUpdate} onGo={go} onDone={onDone} />}
        </div>
      </div>
    </>
  );
}
