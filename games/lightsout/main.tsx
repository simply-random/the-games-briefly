import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../shared/theme.css';
import './game.css';
import { AppLightsOut } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppLightsOut />
  </StrictMode>,
);
