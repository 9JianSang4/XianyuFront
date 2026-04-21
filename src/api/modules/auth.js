import request from '../request.js'

export const login = (name, password) =>
  request.post('/api/login', { name, password })

export const register = (name, password) =>
  request.post('/api/users', { name, password })

export const changePassword = (oldPassword, newPassword) =>
  request.put('/api/password/change', { old_password: oldPassword, new_password: newPassword })
