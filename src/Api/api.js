/**
 * Markaziy API klient
 */

import axios from 'axios'
import { store } from '../redux/store'
import { updateTokens, logout } from '../redux/authSlice'

// ─── Base URL ─────────────────────────────────────────────────────────────────
export const BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, '') ||
  'https://zuhrstar-api.vercel.app'

// ─── Axios instance ───────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
})

// ─── Token refresh queue ──────────────────────────────────────────────────────
let isRefreshing = false
let failedQueue = []

const isJwtExpired = token => {
  if (!token) return true
  try {
    const payload = JSON.parse(atob(token.split('.')[1] || ''))
    const expMs = (payload?.exp || 0) * 1000
    // 10s buffer to avoid race conditions.
    return !expMs || expMs <= Date.now() + 10000
  } catch {
    return true
  }
}

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) prom.reject(error)
    else prom.resolve(token)
  })
  failedQueue = []
}

// ─── Request interceptor ──────────────────────────────────────────────────────
api.interceptors.request.use(
  config => {
    const { accessToken } = store.getState().auth
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`
    }
    return config
  },
  error => Promise.reject(error)
)

// ─── Response interceptor: 401 → refresh ─────────────────────────────────────
api.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config
    const requestUrl = originalRequest?.url || ''
    const isAuthEndpoint =
      requestUrl.includes('/students/login') ||
      requestUrl.includes('/students/refresh-token') ||
      requestUrl.includes('/students/refresh')
    const { accessToken } = store.getState().auth

    if (error.response?.status === 401 && !originalRequest?._retry && !isAuthEndpoint) {
      // If access token is still valid time-wise, this 401 is likely permission-related.
      // In that case, do not trigger refresh or logout.
      if (accessToken && !isJwtExpired(accessToken)) {
        return Promise.reject(error)
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then(token => {
            if (!token) return Promise.reject(error)
            originalRequest.headers.Authorization = `Bearer ${token}`
            return api(originalRequest)
          })
          .catch(err => Promise.reject(err))
      }

      originalRequest._retry = true
      isRefreshing = true

      const { refreshToken } = store.getState().auth

      if (!refreshToken) {
        store.dispatch(logout())
        processQueue(error, null)
        isRefreshing = false
        return Promise.reject(error)
      }

      try {
        const res = await axios.post(`${BASE_URL}/api/students/refresh-token`, { refreshToken })
        const { accessToken: newAccessToken, refreshToken: newRefreshToken } = res.data

        store.dispatch(updateTokens({ accessToken: newAccessToken, refreshToken: newRefreshToken }))
        api.defaults.headers.Authorization = `Bearer ${newAccessToken}`
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`

        processQueue(null, newAccessToken)
        return api(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        store.dispatch(logout())
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject(error)
  }
)

// ════════════════════════════════════════════════════════════════════════════
// AUTH API
// ════════════════════════════════════════════════════════════════════════════
export const authAPI = {
  login: (studentPhone, password) =>
    axios.post(`${BASE_URL}/api/students/login`, { studentPhone, password }),

  refresh: (refreshToken) =>
    axios.post(`${BASE_URL}/api/students/refresh-token`, { refreshToken }),
}

// ════════════════════════════════════════════════════════════════════════════
// STUDENTS API
// ════════════════════════════════════════════════════════════════════════════
export const studentsAPI = {
  getMe:    (config)       => api.get('/students/me', config),
  updateMe: (data, config) => api.patch('/students/me', data, config),
}

// ════════════════════════════════════════════════════════════════════════════
// GROUPS API
// ════════════════════════════════════════════════════════════════════════════
export const groupsAPI = {
  getMyGroups: async (config = {}) => {
    const user = store.getState().auth?.user

    if (!user?.groups?.length) return { data: [] }

    const rawIds = user.groups.map(entry => {
      if (typeof entry === 'string') return entry
      if (typeof entry?.group === 'string') return entry.group
      if (typeof entry?._id === 'string') return entry._id
      return null
    }).filter(Boolean)

    const ids = [...new Set(rawIds)]

    if (!ids.length) return { data: [] }

    const results = await Promise.allSettled(
      ids.map(id => api.get(`/groups/${id}`, { signal: config.signal }))
    )

    const groups = results
      .filter(r => r.status === 'fulfilled')
      .map(r => r.value.data?.group || r.value.data)
      .filter(g => g && g._id)

    return { data: groups }
  },

  getById: (id, config) => api.get(`/groups/${id}`, config),
}

// ════════════════════════════════════════════════════════════════════════════
// LESSONS API
// ════════════════════════════════════════════════════════════════════════════
export const lessonsAPI = {
  getByGroup:  (groupId, config)  => api.get(`/groups/${groupId}/lessons`, config),
  getById:     (lessonId, config) => api.get(`/lessons/${lessonId}`, config),
  getByCourse: (courseId, config) => api.get(`/courses/${courseId}/lessons`, config),
}

// ════════════════════════════════════════════════════════════════════════════
// EXTRA LESSONS API
// ════════════════════════════════════════════════════════════════════════════
export const extraLessonsAPI = {
  // ── Support teachers ──────────────────────────────────────────────────
  getSupportTeachers: (config) =>
    api.get('/extra-lessons/support-teachers', config),

  assignSupportTeacher: (userId, config) =>
    api.post(`/extra-lessons/support-teachers/${userId}`, {}, config),

  removeSupportTeacher: (userId, config) =>
    api.delete(`/extra-lessons/support-teachers/${userId}`, config),

  // ── Availability ──────────────────────────────────────────────────────
  // GET /api/extra-lessons/availability?teacherId=...&date=YYYY-MM-DD
  getAvailability: (teacherId, date, config) =>
    api.get('/extra-lessons/availability', {
      params: { teacherId, date },
      ...config,
    }),

  // ── Student booking ───────────────────────────────────────────────────
  // POST /api/extra-lessons/book  — body: { teacherId, scheduledAt, studentNote? }
  book: (data, config) =>
    api.post('/extra-lessons/book', data, config),

  // ── Student: my lessons ───────────────────────────────────────────────
  getMyLessons: (config) =>
    api.get('/extra-lessons/my-lessons', config),

  // ── Pending requests (admin / teacher view) ───────────────────────────
  getRequests: (config) =>
    api.get('/extra-lessons/requests', config),

  // ── Generic CRUD (admin / employee) ──────────────────────────────────
  getAll:  (config)          => api.get('/extra-lessons', config),
  getById: (id, config)      => api.get(`/extra-lessons/${id}`, config),
  // Support teacher direct create (auto-confirmed).
  createDirect: (data, config) => api.post('/extra-lessons', data, config),
  create:  (data, config)    => api.post('/extra-lessons', data, config),
  update:  (id, data, config)=> api.patch(`/extra-lessons/${id}`, data, config),
  remove:  (id, config)      => api.delete(`/extra-lessons/${id}`, config),

  // ── Status transitions ────────────────────────────────────────────────
  approve:  (id, config) => api.patch(`/extra-lessons/${id}/approve`,  {}, config),
  deny:     (id, config) => api.patch(`/extra-lessons/${id}/deny`,     {}, config),
  complete: (id, config) => api.patch(`/extra-lessons/${id}/complete`, {}, config),

  // ── Students in a lesson ──────────────────────────────────────────────
  addStudents: (id, studentIds, config) =>
    api.post(`/extra-lessons/${id}/students`, { studentIds }, config),

  removeStudent: (id, studentId, config) =>
    api.delete(`/extra-lessons/${id}/students/${studentId}`, config),
}

// ════════════════════════════════════════════════════════════════════════════
// MARKS API
// ════════════════════════════════════════════════════════════════════════════
export const marksAPI = {
  getMy:      (config)          => api.get('/students/me/marks', config),
  getByGroup: (groupId, config) => api.get(`/groups/${groupId}/marks`, config),
}

// ════════════════════════════════════════════════════════════════════════════
// RANKING API
// ════════════════════════════════════════════════════════════════════════════
export const rankingAPI = {
  getAll:     (filter, config)  => api.get('/ranking', { params: { filter }, ...config }),
  getByGroup: (groupId, config) => api.get(`/groups/${groupId}/ranking`, config),
}

// ════════════════════════════════════════════════════════════════════════════
// HOMEWORKS API
// ════════════════════════════════════════════════════════════════════════════
export const homeworksAPI = {
  getMy: (config) => api.get('/students/me/homeworks', config),

  submit: (data, config) => api.post('/homeworks', data, config),

  submitForLesson: (lessonId, formData, config) =>
    api.post(`/homework/lessons/${lessonId}/submissions`, formData, {
      ...config,
      headers: { 'Content-Type': 'multipart/form-data', ...config?.headers },
    }),

  getForLesson: (lessonId, groupId, config) =>
    api.get(`/homework/lessons/${lessonId}`, { params: { groupId }, ...config }),
}

export default api