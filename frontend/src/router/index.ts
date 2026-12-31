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
      component: GroupOrdersView
    },
    {
      path: '/new-group-order',
      name: 'new-group-order',
      component: NewGroupOrderView
    },
    {
      path: '/tastings',
      name: 'tastings',
      component: TastingsView
    },
    {
      path: '/the-shelf',
      name: 'the-shelf',
      component: TheShelfView
    },
    {
      path: '/write-brewnote/:bagId',
      name: 'write-brewnote',
      component: WriteBrewNote
    },
    {
      path: '/view-brewnote/:bagId',
      name: 'ViewBrewNotes',
      component: ViewBrewNote
    },
    {
      path: '/host-tasting',
      name: 'host-tasting',
      component: HostTastingView
    },
    {
      path: '/cupping-room',
      name: 'cupping-room',
      component: CuppingRoomView 
    },
    {
      path: '/the-grinder-and-the-scale',
      name: 'The Grinders And The Scales',
      component: TheGrinderAndTheScales
    },
    {
      path: '/reserve-grinder-scale',
      name: 'reserve grinder scale',
      component: ReserveGrinderScaleView
    },
    {
      path: '/transfers',
      name: 'Transfer-Coffee-Bag',
      component: TransferBag
    }
  ]
})

export default router