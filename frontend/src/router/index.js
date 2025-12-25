import { createRouter, createWebHistory } from 'vue-router'
import Login from '../components/Login.vue'
import Tasks from '../components/Tasks.vue'
import TaskTemplates from '../components/TaskTemplates.vue'
import Users from '../components/Users.vue'

import Workflow from '../components/Workflow.vue'
import Reports from '../components/Reports.vue'
import StockReport from '../components/StockReport.vue'
import StockIssues from '../components/StockIssues.vue'
import Brands from '../components/Brands.vue'

const routes = [
  { path: '/login', component: Login },
  { path: '/', redirect: '/tasks' },
  { path: '/tasks', component: Tasks, meta: { requiresAuth: true } },
  { path: '/task-templates', component: TaskTemplates, meta: { requiresAuth: true } },
  { path: '/stock-report', component: StockReport, meta: { requiresAuth: true } },
  { path: '/users', component: Users, meta: { requiresAuth: true, roles: ['admin','patron','yonetici'] } },
  { path: '/stock-issues', component: StockIssues, meta: { requiresAuth: true, adminOnly: true } },
  { path: '/brands', component: Brands, meta: { requiresAuth: true, roles: ['admin','patron'] } },
  { path: '/workflow', component: Workflow, meta: { requiresAuth: true, roles: ['admin','patron'] } },
  { path: '/reports', component: Reports, meta: { requiresAuth: true, roles: ['admin','patron'] } },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  if (to.meta.requiresAuth && !token) return next('/login')

  // role-based restriction: kasiyer, depo, satis only see /tasks
  // role-based restriction: kasiyer, depo, satis only allowed specific pages
  const allowedRoles = ['kasiyer', 'depo', 'satis']
  const allowedForStore = ['/tasks', '/stock-report']
  if (user && allowedRoles.includes(user.role)) {
    if (!allowedForStore.includes(to.path)) return next('/tasks')
  }

  // role-restricted routes via meta.roles (if present)
  if (to.meta.roles && !to.meta.roles.includes(user?.role)) return next('/tasks')

  next()
})

export default router
