import axios from 'axios'

const TOKEN_KEY = 'talabat_token'
const USER_KEY = 'talabat_user'

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Attach JWT Bearer token to every request if the user is logged in
axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// On 401: only force-logout if a Bearer token was actually sent
// and NEVER on /auth/login or /auth/register (so wrong passwords show a toast)
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const url = error.config?.url || ''
    const hadAuthHeader = Boolean(error.config?.headers?.Authorization)
    const isAuthEndpoint =
      url.includes('/auth/login') || url.includes('/auth/register')

    if (status === 401 && hadAuthHeader && !isAuthEndpoint) {
      try {
        const storedUser = JSON.parse(localStorage.getItem(USER_KEY) || 'null')
        if (storedUser?.userId) {
          localStorage.removeItem(`talabat_cart_${storedUser.userId}`)
        }
      } catch {
        // ignore invalid JSON in localStorage
      }

      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(USER_KEY)
      window.dispatchEvent(new Event('talabat:unauthorized'))
    }

    return Promise.reject(error)
  },
)

export default axiosClient