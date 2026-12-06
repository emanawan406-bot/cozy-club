import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <App />
        <Toaster position="top-center" toastOptions={{ style: { background: '#49382E', color: '#FFFEFC', fontSize: '14px' } }} />
      </BrowserRouter>
    </MotionConfig>
  </React.StrictMode>
);
