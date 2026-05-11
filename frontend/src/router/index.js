import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue')
  },
  {
    path: '/category/:name',
    name: 'Category',
    component: () => import('../views/Category.vue')
  },
  {
    path: '/novel/:id',
    name: 'NovelDetail',
    component: () => import('../views/NovelDetail.vue')
  },
  {
    path: '/read/:chapterId',
    name: 'Reader',
    component: () => import('../views/Reader.vue')
  },
  {
    path: '/bookshelf',
    name: 'Bookshelf',
    component: () => import('../views/Bookshelf.vue')
  },
  {
    path: '/rankings/:type',
    name: 'Rankings',
    component: () => import('../views/Rankings.vue')
  },
  {
    path: '/search',
    name: 'Search',
    component: () => import('../views/Search.vue')
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue')
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/Register.vue')
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('../views/Settings.vue')
  },
  {
    path: '/bookmarks',
    name: 'Bookmarks',
    component: () => import('../views/Bookmarks.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
