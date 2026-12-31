import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../shared/theme.css';
import { AppTriPeaks } from './App';
import './game.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppTriPeaks />
  </StrictMode>,
);
