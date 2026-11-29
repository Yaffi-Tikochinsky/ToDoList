import axios from 'axios';

// Config Defaults - every request will start with this address (the API).
// The address comes from the environment (.env locally, Environment tab on Render); it is baked in at build time.
axios.defaults.baseURL = process.env.REACT_APP_API_URL;

// Request interceptor - attach the token (if we have one) to every request
axios.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - log every error, and send the user to login on 401
axios.interceptors.response.use(
  response => response,
  error => {
    console.error(
      'API error:',
      error.response?.status,
      error.response?.data || error.message
    );

    // A wrong password on /login also returns 401; redirecting then would hide the error message
    const isAuthRequest = ['/login', '/register'].includes(error.config?.url);
    if (error.response?.status === 401 && !isAuthRequest) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

const service = {
  getTasks: async () => {
    const result = await axios.get('/items');
    return result.data;
  },

  addTask: async (name) => {
    const result = await axios.post('/items', { name, isComplete: false });
    return result.data;
  },

  setCompleted: async (id, isComplete) => {
    const result = await axios.put(`/items/${id}`, { isComplete });
    return result.data;
  },

  deleteTask: async (id) => {
    await axios.delete(`/items/${id}`);
  },

  register: async (username, password) => {
    const result = await axios.post('/register', { username, password });
    localStorage.setItem('token', result.data.token);
  },

  login: async (username, password) => {
    const result = await axios.post('/login', { username, password });
    localStorage.setItem('token', result.data.token);
  },

  logout: () => {
    localStorage.removeItem('token');
  },

  isLoggedIn: () => !!localStorage.getItem('token')
};

export default service;
