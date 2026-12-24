const esLocal = ['localhost', '127.0.0.1'].includes(window.location.hostname);

export const API_URL = esLocal
  ? 'http://localhost:5080/api'
  : 'https://logistica-prueba-inter-daniel.azurewebsites.net/api';
