import React, { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './styles/index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)

// A deploy can remove hashed chunks an old tab still references; reload once to pick up the new build.
window.addEventListener('vite:preloadError', () => {
  const last = Number(sessionStorage.getItem('lycoris_chunk_reload')) || 0;
  if (Date.now() - last < 10000) return;
  sessionStorage.setItem('lycoris_chunk_reload', String(Date.now()));
  window.location.reload();
});

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .catch((err) => {
        console.warn('Service Worker registration failed:', err);
      });
  });
}
