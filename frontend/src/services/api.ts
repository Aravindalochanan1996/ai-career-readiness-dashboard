const BASE_URL = 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const api = {
  get: async (endpoint: string) => {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: getHeaders(),
    });
    if (!response.ok) {
      if (response.status === 440) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || 'Network response error');
    }
    return response.json();
  },

  post: async (endpoint: string, body: any) => {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      if (response.status === 440) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || 'Network response error');
    }
    return response.json();
  },

  upload: async (endpoint: string, file: File) => {
    const token = localStorage.getItem('token');
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const formData = new FormData();
    formData.append('resume', file);

    const response = await fetch(`${BASE_URL}${endpoint}`, {
      method: 'POST',
      headers,
      body: formData,
    });
    if (!response.ok) {
      if (response.status === 440) {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
      const err = await response.json().catch(() => ({}));
      throw new Error(err.message || 'File upload error');
    }
    return response.json();
  }
};
