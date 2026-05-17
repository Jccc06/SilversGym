import { createRouter, createWebHistory } from 'vue-router'
import { getAuth } from 'firebase/auth'
import HomeView from '../views/HomeView.vue'
import ReviewsView from '../views/ReviewsView.vue'
import FaqView from '../views/FaqView.vue'
import LoginView from '../views/LoginView.vue'
import SignupView from '../views/SignupView.vue'
import AccountView from '../views/AccountView.vue'
import CuotasView from '../views/CuotasView.vue'
import DatosBancariosView from '../views/DatosBancariosView.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
  },
  {
    path: '/opiniones',
    name: 'reviews',
    component: ReviewsView,
  },
  {
    path: '/preguntas-frecuentes',
    name: 'faq',
    component: FaqView,
  },
  {
    path: '/iniciar-sesion',
    name: 'login',
    component: LoginView,
  },
  {
    path: '/inscribirse',
    name: 'signup',
    component: SignupView,
  },
  {
    path: '/tu-cuenta',
    name: 'account',
    component: AccountView,
    meta: { requiresAuth: true },
  },
  {
    path: '/cuotas',
    name: 'fees',
    component: CuotasView,
    meta: { requiresAuth: true },
  },
  {
    path: '/datos-bancarios',
    name: 'bank-details',
    component: DatosBancariosView,
    meta: { requiresAuth: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to, from, next) => {
  const auth = getAuth()
  const user = auth.currentUser

  if (to.meta.requiresAuth && !user) {
    next('/iniciar-sesion')
  } else {
    next()
  }
})

export default router
