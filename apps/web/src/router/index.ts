import { createRouter, createWebHistory } from 'vue-router'
import { RouteName } from '@/constants'
import useAuthStore from '@/stores/auth'

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    requiresSuperadmin?: boolean
    guestOnly?: boolean
    bare?: boolean
  }
}

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', name: RouteName.Home, component: () => import('@/pages/Home.vue') },
    {
      path: '/sign-in',
      name: RouteName.SignIn,
      component: () => import('@/pages/SignIn.vue'),
      meta: { guestOnly: true }
    },
    {
      path: '/sign-up',
      name: RouteName.SignUp,
      component: () => import('@/pages/SignUp.vue'),
      meta: { guestOnly: true }
    },
    {
      path: '/quests',
      name: RouteName.Dashboard,
      component: () => import('@/pages/Dashboard.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/profile',
      name: RouteName.Profile,
      component: () => import('@/pages/Profile.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/quests/:questId',
      name: RouteName.QuestEditor,
      component: () => import('@/pages/QuestEditor.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/quests/:questId/results',
      name: RouteName.QuestResults,
      component: () => import('@/pages/QuestResults.vue'),
      meta: { requiresAuth: true }
    },
    { path: '/q/:slug', name: RouteName.PlayIntro, component: () => import('@/pages/PlayIntro.vue') },
    { path: '/play/:playId', name: RouteName.Play, component: () => import('@/pages/Play.vue') },
    { path: '/play/:playId/result', name: RouteName.PlayResult, component: () => import('@/pages/PlayResult.vue') },
    {
      path: '/admin',
      name: RouteName.Admin,
      component: () => import('@/pages/Admin.vue'),
      meta: { requiresAuth: true, requiresSuperadmin: true }
    },
    { path: '/:pathMatch(.*)*', name: RouteName.NotFound, component: () => import('@/pages/NotFound.vue') }
  ]
})

router.beforeEach(async to => {
  const auth = useAuthStore()
  try {
    await auth.restore()
  } catch (error) {
    console.error('Session restore failed', error)
  }

  if (to.meta.requiresAuth && !auth.isSignedIn) return { name: RouteName.SignIn, query: { redirect: to.fullPath } }
  if (to.meta.requiresSuperadmin && !auth.isSuperadmin) return { name: RouteName.Dashboard }
  if (to.meta.guestOnly && auth.isSignedIn) return { name: RouteName.Dashboard }
  return true
})

export default router
