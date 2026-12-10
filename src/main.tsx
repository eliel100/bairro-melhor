import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../identidade/fontes.css';
import '../identidade/identidade.css';
import 'leaflet/dist/leaflet.css';
import './styles.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
