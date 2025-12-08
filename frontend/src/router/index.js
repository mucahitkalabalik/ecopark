import { createRouter, createWebHistory } from 'vue-router'
import Login from '../components/Login.vue'
import Tasks from '../components/Tasks.vue'
import TaskTemplates from '../components/TaskTemplates.vue'
import Users from '../components/Users.vue'

import Workflow from '../components/Workflow.vue'
import Reports from '../components/Reports.vue'

const routes = [
  { path: '/login', component: Login },
  { path: '/', redirect: '/tasks' },
  { path: '/tasks', component: Tasks, meta: { requiresAuth: true } },
  { path: '/task-templates', component: TaskTemplates, meta: { requiresAuth: true } },
  { path: '/users', component: Users, meta: { requiresAuth: true, adminOnly: true } },
  { path: '/workflow', component: Workflow, meta: { requiresAuth: true, adminOnly: true } },
  { path: '/reports', component: Reports, meta: { requiresAuth: true, adminOnly: true } },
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
  const allowedRoles = ['kasiyer', 'depo', 'satis']
  if (user && allowedRoles.includes(user.role)) {
    if (to.path !== '/tasks') return next('/tasks')
  }

  // adminOnly routes
  if (to.meta.adminOnly && user?.role !== 'admin') return next('/tasks')

  next()
})

export default router
