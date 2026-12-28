import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import '@tombp/arcade/arcade.css';
import '@fontsource/bagel-fat-one/latin.css';
import '@fontsource/bagel-fat-one/latin-ext.css';
import '@fontsource-variable/sofia-sans/wght.css';
import '@fontsource-variable/sofia-sans-condensed/wght.css';

import { App } from './App.js';
import './styles.css';
import './jeu.css';

const racine = document.getElementById('root');
if (racine === null) throw new Error('Point de montage introuvable : #root');
createRoot(racine).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
