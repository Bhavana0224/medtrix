import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_MEDTRIX_API_URL || 'http://127.0.0.1:8000/api',
  timeout: 5000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('medtrix-access-token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})
