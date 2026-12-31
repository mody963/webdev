import { createRouter, createWebHistory } from 'vue-router'

import MainMenuView from '../views/MainMenuView.vue'
import GroupOrdersView from '../views/GroupOrdersView.vue'
import NewGroupOrderView from '../views/NewGroupOrderView.vue'
import TastingsView from '../views/TastingsView.vue'
import TheShelfView from '../views/TheShelfView.vue'
import WriteBrewNote from '@/components/WriteBrewNote.vue'
import ViewBrewNote from '../views/BrewNoteView.vue'
import HostTastingView from '../views/HostTastingView.vue'
import CuppingRoomView from '@/views/CuppingRoomView.vue'
import ReserveGrinderScaleView from '@/views/ReserveGrinderScaleView.vue'
import TheGrinderAndTheScales from '@/views/TheGrinderAndTheScales.vue'
import TransferBag from '@/views/TransferBag.vue'
import LoginView from '../views/LoginView.vue'
import { useAuth } from '../composables/useAuth'


const router = createRouter({
  history: createWebHistory(),

  routes: [
    {
      path: '/login',
      name: 'login',
      component: LoginView
    },
    {
      path: '/',
      name: 'main-menu',
      component: MainMenuView
    },
    {
      path: '/group-orders',
      name: 'group-orders',
      component: GroupOrdersView,
      meta: { requiresAuth: true }
    },
    {
      path: '/new-group-order',
      name: 'new-group-order',
      component: NewGroupOrderView,
      meta: { requiresAuth: true }
    },
    {
      path: '/tastings',
      name: 'tastings',
      component: TastingsView,
      meta: { requiresAuth: true }
    },
    {
      path: '/the-shelf',
      name: 'the-shelf',
      component: TheShelfView,
      meta: { requiresAuth: true }
    },
    {
      path: '/write-brewnote/:bagId',
      name: 'write-brewnote',
      component: WriteBrewNote,
      meta: { requiresAuth: true }
    },
    {
      path: '/view-brewnote/:bagId',
      name: 'ViewBrewNotes',
      component: ViewBrewNote,
      meta: { requiresAuth: true }
    },
    {
      path: '/host-tasting',
      name: 'host-tasting',
      component: HostTastingView,
      meta: { requiresAuth: true }
    },
    {
      path: '/cupping-room',
      name: 'cupping-room',
      component: CuppingRoomView,
      meta: { requiresAuth: true }
    },
    {
      path: '/the-grinder-and-the-scale',
      name: 'The Grinders And The Scales',
      component: TheGrinderAndTheScales,
      meta: { requiresAuth: true }
    },
    {
      path: '/reserve-grinder-scale',
      name: 'reserve grinder scale',
      component: ReserveGrinderScaleView,
      meta: { requiresAuth: true }
    },
    {
      path: '/transfers',
      name: 'Transfer-Coffee-Bag',
      component: TransferBag,
      meta: { requiresAuth: true }
    }
  ]
})

router.beforeEach((to, _from) => {

    const { isLoggedIn } = useAuth()

    const requiresAuth = to.matched.some(
        record => record.meta.requiresAuth
    )

    if (requiresAuth && !isLoggedIn.value) {
        return {
            path: '/login',
            query: { redirect: to.fullPath }
        }
    }
})

export default router