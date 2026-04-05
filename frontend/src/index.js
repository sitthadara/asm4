import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { BrowserRouter as Router } from 'react-router-dom'
import {Toaster} from 'react-hot-toast'
import { CookiesProvider } from 'react-cookie'

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <Router>
      <Toaster
        position="bottom-center"
        reverseOrder={false}
      />
      <CookiesProvider>
        <App />
      </CookiesProvider>
    </Router>
  </React.StrictMode>,
);

reportWebVitals();
