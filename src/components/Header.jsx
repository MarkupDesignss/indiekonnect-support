import React, { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Header({ profile, onLogout }) {
  const [logo, setLogo] = useState('');
  useEffect(() => {
    const controller = new AbortController();
  
    api.getLogo(controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return;
  
        const logoUrl = response?.data?.logo?.trim();
  
        if (!logoUrl) return;
  
        // Header logo
        setLogo(logoUrl);
  
        // Browser favicon
        let favicon = document.getElementById("app-favicon");
  
        if (!favicon) {
          favicon = document.createElement("link");
          favicon.id = "app-favicon";
          favicon.rel = "icon";
          document.head.appendChild(favicon);
        }
  
        favicon.href = logoUrl;
      })
      .catch(() => {});
  
    return () => controller.abort();
  }, []);

  return (
    <header className="ik-header">
      <div className="header-inner">
        <div className="brand">
          <div className="ik-logo">
            {logo ? <img src={logo} alt="IndieKonnect" referrerPolicy="no-referrer" onError={() => setLogo('')} /> : <span className="logo-fallback">IK</span>}
          </div>
          <div className="brand-copy">
            <strong>IndieKonnect</strong>
            <span>Member Profile Portal</span>
          </div>
        </div>
        {profile ? (
          <div className="header-actions">
            <div className="member-id"><span>BA ID</span><strong>{profile.ba_id}</strong></div>
            <button onClick={onLogout} className="logout">Sign out</button>
          </div>
        ) : <span className="secure-label">Secure member access</span>}
      </div>
    </header>
  );
}
