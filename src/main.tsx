import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { I18nProvider } from './i18n.tsx';
import './index.css';

// Safely handle benign Vite HMR websocket disconnection errors in iframe preview
window.addEventListener('unhandledrejection', (event) => {
  if (
    event.reason &&
    (String(event.reason).includes('WebSocket') ||
      String(event.reason.message).includes('WebSocket') ||
      String(event.reason).includes('vite'))
  ) {
    event.preventDefault();
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </StrictMode>,
);

