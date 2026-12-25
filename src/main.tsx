import '@fontsource/lora/latin-600.css';
import '@fontsource/lora/latin-700.css';
import '@fontsource/playfair-display/latin-700.css';
import './stil.css';
import { createRoot } from 'react-dom/client';
import { App } from './oberflaeche/app';

createRoot(document.getElementById('app') as HTMLElement).render(<App />);
