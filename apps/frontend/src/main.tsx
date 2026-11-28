import React from 'react';
import axios from 'axios';
import ReactDOM from 'react-dom/client';
import './index.css';
import { BrowserRouter } from 'react-router-dom';
import { Auth } from './components/Auth.tsx';
import './theme.css';

import './common/appearance';

const generations = new WeakMap<object, string | null>();
axios.interceptors.request.use((config) => { generations.set(config, localStorage.getItem('fct-session-generation')); return config; });
axios.interceptors.response.use(undefined, (error) => {
  const config = error.config;
  if (error.response?.status === 401 && config && !/\/user\/(login|verify-token|session\/migrate|password|google)/.test(config.url || '') && generations.get(config) === localStorage.getItem('fct-session-generation')) {
    window.dispatchEvent(new Event('fct-session-expired'));
  }
  return Promise.reject(error);
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Auth />
    </BrowserRouter>
  </React.StrictMode>,
);
