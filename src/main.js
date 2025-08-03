import { createApp } from 'vue';
import App from './App.vue';
import { createStore } from 'vuex';
import { createRouter, createWebHistory } from 'vue-router'; // 修改导入
import EditHomepage from './components/EditHomepage.vue';
import HomePageView from './views/HomePageView.vue'; 
import ProfileView from './views/ProfileView.vue';

// 创建 Vuex Store
const store = createStore({
  state() {
    return {
      user: null,
      homepageContent: []  // 存储主页内容
    };
  },
  mutations: {
    setUser(state, user) {
      state.user = user;
    },
    setHomepageContent(state, content) {
      state.homepageContent = content;
    }
  },
  actions: {
    async fetchHomepageContent({ commit }) {
      const response = await fetch('/api/user/homepage');
      const data = await response.json();
      commit('setHomepageContent', data);
    },
    async updateHomepageContent({ commit }, content) {
      await fetch('/api/user/homepage', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(content)
      });
      commit('setHomepageContent', content);
    }
  }
});

// 创建路由实例
const routes = [
  { path: '/', component: HomePageView },
  { path: '/profile', component: ProfileView },
  { path: '/edit-homepage', component: EditHomepage }
];

const router = createRouter({
  history: createWebHistory(),  // 使用 createWebHistory 创建路由
  routes,
});

// 创建 Vue 应用
const app = createApp(App);

// 使用 Vuex 和 Vue Router 插件
app.use(store);
app.use(router);

// 挂载应用到 DOM
app.mount('#app');
