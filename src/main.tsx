// StrictMode disabled - causes double Y.Doc creation with y-webrtc
// See: https://github.com/yjs/y-webrtc/issues/47
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(<App />)
