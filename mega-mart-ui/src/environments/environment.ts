const isLocal = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '192.168.29.236');

export const environment = {
  production: false,
  apiUrl: isLocal ? 'http://192.168.29.236:5000/api' : 'https://megamart-api-3kxd.onrender.com/api'
};
