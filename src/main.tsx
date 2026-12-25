import '@fontsource/fredoka/latin-500.css';
import '@fontsource/fredoka/latin-600.css';
import './stil.css';
import { createRoot } from 'react-dom/client';
import { App } from './oberflaeche/app';

createRoot(document.getElementById('app') as HTMLElement).render(<App />);
