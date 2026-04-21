import request from '../request.js'

export const getOrders = () => request.get('/api/orders')

export const getOrderDetail = (id) => request.get(`/api/orders/${id}`)

export const updateOrderStatus = (id, status) =>
  request.put(`/api/orders/${id}/status`, { status })

export const deleteOrder = (id) => request.delete(`/api/orders/${id}`)
