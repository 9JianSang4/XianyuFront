import request from '../request.js'

export const getProducts = () => request.get('/api/products')

export const createProduct = (data) => request.post('/api/products', data)

export const updateProduct = (id, data) => request.put(`/api/products/${id}`, data)

export const deleteProduct = (id) => request.delete(`/api/products/${id}`)
