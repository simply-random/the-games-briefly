import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../shared/theme.css';
import './game.css';
import { AppAsteroids } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppAsteroids />
  </StrictMode>,
);
