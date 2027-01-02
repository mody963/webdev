import type {
    CoffeeBag,
    CreateCoffeeBagDto
} from '../types/CoffeeBag.ts'

import { ref, computed } from 'vue'
import { useAuth } from './useAuth'
import { useAPI } from './useAPI'

const coffeeBags = ref<CoffeeBag[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

export function useCoffeeBag() {

  const { request } = useAPI()
  const { userId } = useAuth()

  const myBags = computed(() =>
    coffeeBags.value.filter(
      bag => bag.owner.id === userId.value
    )
  )

  async function fetchCoffeeBags() {

    loading.value = true
    error.value = null

    try {
      coffeeBags.value = await request<CoffeeBag[]>(
        '/api/shelf/coffeebags'
      )
    } catch (err) {
      coffeeBags.value = []
      error.value = err instanceof Error
        ? err.message
        : 'An unknown error occurred'
    } finally {
      loading.value = false
    }
  }

  async function addCoffeeBag(data: CreateCoffeeBagDto) {

    if (loading.value) return false

    loading.value = true
    error.value = null

    try {
      const created = await request<CoffeeBag>(
        '/api/shelf/coffeebags',
        {
          method: 'POST',
          body: JSON.stringify(data)
        }
      )

      coffeeBags.value.push(created)

      return true

    } catch (err) {
      error.value = err instanceof Error
        ? err.message
        : 'Could not create coffee bag'

      return false

    } finally {
      loading.value = false
    }
  }

  function updateCoffeeBag(updatedBag: CoffeeBag) {
    const index = coffeeBags.value.findIndex(
      bag => bag.id === updatedBag.id
    )

    if (index !== -1) {
      coffeeBags.value[index] = updatedBag
    }
  }

  function deleteCoffeeBag(id: number) {
    coffeeBags.value = coffeeBags.value.filter(
      note => note.id !== id
    )
  }

  return {
    myBags,
    coffeeBags,
    loading,
    error,
    fetchCoffeeBags,
    addCoffeeBag,
    updateCoffeeBag,
    deleteCoffeeBag
  }
}