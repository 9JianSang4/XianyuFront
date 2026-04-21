import request from '../request.js'

export const getUsers = () => request.get('/api/users')

export const deleteUser = (id) => request.delete(`/api/users/${id}`)
