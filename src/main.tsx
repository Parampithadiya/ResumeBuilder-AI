import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Guard against cross-origin iframe security errors in sandboxed preview environments
if (typeof window !== 'undefined') {
  window.addEventListener('error', (event) => {
    const msg = event?.message || event?.error?.message || '';
    if (
      msg.includes('Blocked a frame with origin') ||
      msg.includes('cross-origin frame') ||
      event?.error?.name === 'SecurityError'
    ) {
      event.preventDefault();
      event.stopImmediatePropagation();
      console.warn('Prevented cross-origin frame security error:', msg);
    }
  });

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event?.reason;
    const msg = reason?.message || String(reason || '');
    if (
      msg.includes('Blocked a frame with origin') ||
      msg.includes('cross-origin frame') ||
      reason?.name === 'SecurityError'
    ) {
      event.preventDefault();
      console.warn('Prevented cross-origin frame security rejection:', msg);
    }
  });
}

createRoot(document.getElementById('root')!).render(<App />);

