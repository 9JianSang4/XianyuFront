import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import router from './router'
import * as ElementPlusIcons from '@element-plus/icons-vue'
import App from './App.vue'
import './assets/styles/element-override.scss'

const app = createApp(App)

app.use(createPinia())
app.use(ElementPlus)
app.use(router)

for (const [name, component] of Object.entries(ElementPlusIcons)) {
  app.component(name, component)
}

// 初始化用户状态
import { useUserStore } from './stores/user.js'
const userStore = useUserStore()
userStore.loadFromStorage()

app.mount('#app')
