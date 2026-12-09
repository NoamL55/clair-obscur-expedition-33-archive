import '@fontsource-variable/manrope/index.css';
import '@fontsource/cormorant-garamond/latin-400.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/latin-400-italic.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import {LanguageProvider} from './i18n';
import './styles.css';
import './immersion.css';
import './site-redesign.css';
import './gateway-v2.css';
import './home-redesign.css';
import './visual-polish.css';
import './character-scroll-story.css';
import './boss-story.css';
import './gestral-guide.css';
// Le mode de vue (immersif ou page) est posé avant le premier affichage : posé après, il faisait remonter tout le contenu.
{const section=location.hash.slice(1).split('?')[0]||location.pathname.slice(1).split('/')[0]||'accueil';const root=document.documentElement;root.dataset.section=section;root.dataset.view=['accueil','personnages','boss'].includes(section)?'immersive':'page';}
createRoot(document.getElementById('root')!).render(<React.StrictMode><LanguageProvider><App /></LanguageProvider></React.StrictMode>);
