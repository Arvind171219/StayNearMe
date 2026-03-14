import axios from 'axios'

export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || ''

const API = axios.create({
  baseURL: BACKEND_URL ? `${BACKEND_URL}/api` : '/api',
})

API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user'))
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`
  }
  return config
})

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const getImageUrl = (url) => {
  if (!url) return ''
  if (url.startsWith('http')) return url
  return BACKEND_URL ? `${BACKEND_URL}${url}` : url
}

export default API
