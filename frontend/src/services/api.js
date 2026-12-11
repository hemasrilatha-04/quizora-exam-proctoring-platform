import axios from 'axios';

// Base URL where our Spring Boot backend will run
const API_BASE_URL = 'http://localhost:8081/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically attach JWT token to every outgoing request if the user is logged in
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('quizora_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
