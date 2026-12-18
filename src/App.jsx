import React, { useEffect, useState } from 'react';
import { api, getToken, setToken, ApiError, errorText } from './api.js';
import Header from './components/Header.jsx';
import { Alert } from './components/ui.jsx';
import Start from './pages/Start.jsx';
import Portal from './pages/Portal.jsx';

export default function App() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(!!getToken());
  const [done, setDone] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let mounted = true;
    if (!getToken()) return;
    api.status()
      .then((r) => { if (mounted) setProfile(r.profile); })
      .catch((e) => {
        if (!mounted) return;
        if (e instanceof ApiError && e.status === 401) setToken(null);
        setError(errorText(e));
      })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    const handler = () => {
      setProfile(null); setDone(null);
      setError('Your session has expired. Please sign in again.');
    };
    window.addEventListener('mp-expired', handler);
    return () => window.removeEventListener('mp-expired', handler);
  }, []);

  function logout() { setToken(null); setProfile(null); setDone(null); setError(''); }
  function loggedIn(p) { setProfile(p); setError(''); }

  return (
    <div className="ik-app">
      <Header profile={profile} onLogout={logout} />
      <main className="app">
        {loading ? (
          <div className="card narrow loading" role="status">Loading your profile…</div>
        ) : (
          <>
            {!profile && <><div className="auth-notice"><Alert>{error}</Alert></div><Start onLoggedIn={loggedIn} /></>}
            {profile && done && (
              <div className="card narrow success-card">
                <div className="success-icon" aria-hidden="true">✓</div>
                <h1>Details submitted successfully</h1>
                <p>Your details have been submitted for review.{done.kyc_marked_verified ? ' Your KYC has been marked as verified.' : ''}</p>
                <div className="actions"><button className="primary" onClick={logout}>Done</button></div>
              </div>
            )}
            {profile && !done && <Portal profile={profile} onUpdate={setProfile} onDone={setDone} />}
          </>
        )}
      </main>
    </div>
  );
}
