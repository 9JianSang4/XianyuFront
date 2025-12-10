import { createApp } from 'vue';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import router from './router'
import * as ElementPlusIcons from '@element-plus/icons-vue'; // 图标库
import App from './App.vue';
import './assets/all.css'

const app = createApp(App);

// 注册 ElementPlus 及图标
app.use(ElementPlus);
app.use(router)
for (const [name, component] of Object.entries(ElementPlusIcons)) {
  app.component(name, component);
}

app.mount('#app');