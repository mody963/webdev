import { ref, computed, watch } from 'vue'
import type { GroupOrder, GroupOrderResponse } from '../types/GroupOrders'

const API_URL = 'http://localhost:3000/api/grouporders'

// de info van de backend om zetten naar de formatting van de frontend. (data mapping) 
export function mapGroupOrder(order: GroupOrderResponse): GroupOrder {
  return {
    id: order.id,
    beanId: order.bean.id,
    bean: order.bean.name,
    starterId: order.starter.id,
    starter: order.starter.name,
    minimumGrams: order.minimumGrams,
    closingDate: order.closingDate,
    participants: order.shares.map(share => ({
      memberId: share.member.id,
      name: share.member.name,
      grams: share.grams
    })),
    status: order.status
  }
}
 
export function useGroupOrders() {

  // bijhouden of de gegevens nog opgehaald worden en of er errors zijn
  const loading = ref(false)
  const error = ref<string | null>(null)
  const apiOrders = ref<GroupOrder[]>([])

  // READ
  // Load initial state from localStorage
  const orders = ref<GroupOrder[]>(
    JSON.parse(localStorage.getItem('zetsel_group_orders') || '[]') 
  ) // lezen uit de local storage zo niet lege lijst
 
  // orders die al aangemaakt zijn
  if (orders.value.length === 0) {
    orders.value = [
      {
        id: 1,
        bean: 'Ethiopian Yirgacheffe',
        minimumGrams: 250,
        closingDate: '2026-11-01',
        starter: 'Mo',
        participants: [
          { name: 'Mo', grams: 250 },
          { name: 'Aimee', grams: 250 }
        ],
        status: 'open'
      },
      {
        id: 2,
        bean: 'Colombian Supremo',
        minimumGrams: 500,
        closingDate: '2026-09-20',
        starter: 'Daan',
        participants: [
          { name: 'Daan', grams: 500 },
          { name: 'Fernando', grams: 500 }
        ],
        status: 'closed'
      }
    ]
  }
 
  // sync every change naar de  localStorage als er veranderingen zijn. 
  watch(
    orders,
    (latest) => {
      localStorage.setItem('zetsel_group_orders', JSON.stringify(latest))
    },
    { deep: true }
  )
 
  // beide bijgehouden vanuit de lijst zodra er een verandering is
  const openOrders = computed(() => orders.value.filter(o => o.status === 'open'))
  const closedOrders = computed(() => orders.value.filter(o => o.status !== 'open'))
 
  function getTotalGrams(order: GroupOrder): number {
    return order.participants.reduce((sum, p) => sum + p.grams, 0)
  }

  // alle grouporders ophalen vanuit de backend
  async function fetchGroupOrders(token: string) {

    loading.value = true
    error.value = null

    try {
      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch group orders (${response.status})`)
      }

      const data: GroupOrderResponse[] = await response.json()

      apiOrders.value = data.map(mapGroupOrder)

    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Something went wrong'
    } finally {
      loading.value = false
    }
  }
 
  // CREATE
  function addOrder(
    data: Omit<GroupOrder, 'id' | 'participants' | 'status'>
  ) {
    const newOrder: GroupOrder = {
      id: Date.now(),
      ...data,
      // the starter automatisch met een minmaal aanta;
      participants: [{ name: data.starter, grams: data.minimumGrams }],
      status: 'open'
    }
    orders.value.unshift(newOrder)
  } // alleen de meegeleverde data aangepast door user word veranderd. 
 
  // UPDATE
  function updateOrder(updatedOrder: GroupOrder) {
    const index = orders.value.findIndex(o => o.id === updatedOrder.id)
    if (index !== -1) {
      orders.value[index] = updatedOrder
    }
  } // zoeken order zelfde id en dan vervangen.
 
  // DELETE
  function deleteOrder(id: number) {
    orders.value = orders.value.filter(o => o.id !== id)
  } // filtert order zonder desbetref id 
 
  // Join an open order. Returns false if joining was niett possible
  function joinOrder(orderId: number, memberName: string): boolean {
    const order = orders.value.find(o => o.id === orderId)
    if (!order || !memberName || order.status !== 'open') return false
 
    if (order.participants.some(p => p.name === memberName)) return false
 
    order.participants.push({ name: memberName, grams: order.minimumGrams })
    return true
  }
 
  function closeOrder(id: number) {
    const order = orders.value.find(o => o.id === id)
    if (order) {
      order.status = 'closed'
    }
  }
 
  return {
    orders,
    openOrders,
    closedOrders,
    getTotalGrams,
    addOrder,
    updateOrder,
    deleteOrder,
    joinOrder,
    closeOrder,
    apiOrders,
    loading,
    error,
    fetchGroupOrders
  }
}