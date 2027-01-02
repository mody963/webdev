import type { CoffeeBag } from '../types/CoffeeBag.ts'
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
      error.value = err instanceof Error
        ? err.message
        : 'An unknown error occurred'
    } finally {
      loading.value = false
    }
  }

  function addCoffeeBag(data: Omit<CoffeeBag, 'id'>) {
    const newCoffeeBag: CoffeeBag = {
      id: Date.now(),
      ...data
    }
    coffeeBags.value.push(newCoffeeBag)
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