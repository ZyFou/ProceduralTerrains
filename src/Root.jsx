import React, { useCallback, useEffect, useMemo, useState } from 'react';
import App from './App.jsx';
import Landing from './landing/Landing.jsx';
import { LandingProvider } from './landing/landingContext.jsx';
import { randomSessionSeed } from './landing/shared.jsx';
import { AuthProvider } from './auth/AuthContext.jsx';
import { PopupProvider } from './components/ui/PopupProvider.jsx';
import './landing/landing.css';
import { adminApi } from './admin/adminApi.js';
import { visitRoute } from '../api/src/visit-route.js';

const EXIT_MS = 720;
const isDocsRoute = () => /^#\/?docs(?:\/|$)/i.test(window.location.hash);
const INITIAL_BOOT_PROGRESS = Object.freeze({
  stage: 'planning',
  label: 'Planning final frame…',
  progress: 0,
});

export default function Root() {
  const [editorRequested, setEditorRequested] = useState(() => !isDocsRoute());
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);
  const [bootReady, setBootReady] = useState(false);
  const [bootError, setBootError] = useState(null);
  const [bootProgress, setBootProgress] = useState(INITIAL_BOOT_PROGRESS);
  const [sessionSeed] = useState(() => randomSessionSeed());

  useEffect(() => {
    const requestEditor = () => { if (!isDocsRoute()) setEditorRequested(true); };
    window.addEventListener('hashchange', requestEditor);
    return () => window.removeEventListener('hashchange', requestEditor);
  }, []);

  const dismiss = useCallback(() => {
    if (!bootReady || exiting) return;
    setExiting(true);
    setTimeout(() => setVisible(false), EXIT_MS);
  }, [bootReady, exiting]);

  useEffect(() => {
    const showProjects = () => {
      setExiting(false);
      setVisible(true);
    };
    window.addEventListener('terrain-project:home', showProjects);
    return () => window.removeEventListener('terrain-project:home', showProjects);
  }, []);

  useEffect(() => {
    const path = visitRoute(`${window.location.pathname}${window.location.hash}`);
    adminApi.trackVisit(path).catch(() => {});
  }, []);

  const landing = useMemo(
    () => ({ visible, exiting, bootReady, setBootReady, bootError, setBootError, bootProgress, setBootProgress, dismiss, sessionSeed }),
    [visible, exiting, bootReady, bootError, bootProgress, dismiss, sessionSeed],
  );

  const retryBoot = useCallback(() => {
    setBootError(null);
    setBootProgress({
      ...INITIAL_BOOT_PROGRESS,
      label: 'Planning exact scene…',
    });
    window.dispatchEvent(new CustomEvent('terrain-boot:retry'));
  }, []);

  return (
    <PopupProvider>
      <AuthProvider>
        <LandingProvider value={landing}>
          {editorRequested && <App />}
          {visible && (
            <Landing
              exiting={exiting}
              bootReady={bootReady}
              bootError={bootError}
              bootProgress={bootProgress}
              onRetryBoot={retryBoot}
              onLaunch={dismiss}
              sessionSeed={sessionSeed}
              onRequestEditor={() => setEditorRequested(true)}
            />
          )}
        </LandingProvider>
      </AuthProvider>
    </PopupProvider>
  );
}
