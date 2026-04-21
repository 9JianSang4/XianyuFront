import request from '../request.js'

export const uploadImage = (file) => {
  const formData = new FormData()
  formData.append('image', file)
  return request.post('/api/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}
