// obtained with prompt 6.1
// Used to add/retrieve bearer token to each api request after sign in
// Axios client
import axios from 'axios';

export const api = axios.create({
  baseURL: (process.env.REACT_APP_API_URL ||  'http://localhost:4000')
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});