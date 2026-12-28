import { createRoot } from 'react-dom/client';
import '@fontsource-variable/instrument-sans/wdth.css';
import './styles/index.css';
import App from './App.jsx';
import { boot } from './store/store.js';
boot({ route: window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean) });
document.body.style.margin = 0;
createRoot(document.getElementById('root')).render(<App />);
