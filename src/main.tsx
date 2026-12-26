import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {applyDeviceTierAttribute} from './utils/deviceTier';

applyDeviceTierAttribute();

createRoot(document.getElementById('root')!).render(<App />);
