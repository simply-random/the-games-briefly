import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../shared/theme.css';
import './game.css';
import { AppConnect4 } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppConnect4 />
  </StrictMode>,
);
