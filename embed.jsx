/** Library entry for hosts that already provide React 18: exposes window.ResolveAI.App. */
import { useRef } from 'react';
import './styles/index.css';
import Root from './App.jsx';
import { boot } from './store/store.js';
export function App({ screen = 'command', item, theme }) {
  const ready = useRef(false);
  if (!ready.current) { boot({ route: [screen, item].filter(Boolean), persist: false, embedded: true, theme }); ready.current = true; }
  return <Root embedded />;
}
