import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { readLegacyTheme, useStore } from './store';
import { initTheme } from './ds';
import { connectViewRouting } from './lib/viewRouting';
import './index.css';
import './identity.css';
// The dashboard is a lazy route too; the canonical layout must be loaded at first paint.
import './ecosystem-layout.css';

initTheme(readLegacyTheme);

// Initialize before the first render, outside StrictMode's effect replay.
const disconnectRouting = connectViewRouting(useStore, window);
if (import.meta.hot) import.meta.hot.dispose(disconnectRouting);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
