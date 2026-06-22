import { StrictMode } from 'react';
import * as ReactDOM from 'react-dom/client';
import App from './app/app';
import { EnvironmentManager } from '@org/openapi-client';

// Configure each microservice's client with its own base URL.
// Auth service owns port 3001, Items service owns port 3002, Notes service owns port 3003.
// In production, replace these with environment-specific URLs
// (or a single API-gateway URL for all).
EnvironmentManager.configure({
  authServiceUrl: 'http://localhost:3001',
  itemsServiceUrl: 'http://localhost:3002',
  notesServiceUrl: 'http://localhost:3003',
});

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);

root.render(
  <StrictMode>
    <App />
  </StrictMode>,
);
