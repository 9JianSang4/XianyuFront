import request from '../request.js'

export const getCart = () => request.get('/api/cart')

export const addToCart = (productId, quantity = 1) =>
  request.post('/api/cart', { product_id: productId, quantity })

export const updateCartItem = (productId, quantity) =>
  request.put(`/api/cart/${productId}`, { quantity })

export const removeFromCart = (productId) =>
  request.delete(`/api/cart/${productId}`)

export const checkoutCart = () => request.post('/api/cart/checkout')
