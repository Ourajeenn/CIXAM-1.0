import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { CixamServicesProvider } from './composition/CixamServicesContext.jsx';
import { createBrowserStorageServices } from './composition/createCixamServices.js';
import './styles/app.css';
import './styles/learning.css';

const services = createBrowserStorageServices(window);

createRoot(document.getElementById('root')).render(
  <CixamServicesProvider services={services}>
    <App />
  </CixamServicesProvider>,
);
