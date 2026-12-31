import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../shared/theme.css';
import { AppLiarsDice } from './App';
import './game.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppLiarsDice />
  </StrictMode>,
);
