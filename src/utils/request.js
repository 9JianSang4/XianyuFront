// src/utils/request.js
import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8080', // 确保与API地址一致
    timeout: 10000,
    headers: { 'Content-Type': 'application/json' }
});

// 请求拦截器（添加 Token 等）
api.interceptors.request.use(config => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// 响应拦截器（只处理错误，不改变成功响应的结构）
api.interceptors.response.use(
    response => response, // 重要：返回整个响应对象
    error => {
        console.error('API Error:', error.response?.data || error.message);

        // 统一错误提示（根据实际需求调整）
        let errorMessage = '请求失败';
        if (error.response) {
            errorMessage = error.response.data?.message || `服务器错误 (${error.response.status})`;
        } else if (error.message.includes('timeout')) {
            errorMessage = '请求超时';
        }

        // 可以在此处显示全局错误提示，如：
        // ElMessage.error(errorMessage);

        return Promise.reject(error);
    }
);

export default api;