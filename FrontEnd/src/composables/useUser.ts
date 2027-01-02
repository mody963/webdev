import type { User } from '../types/User.ts'
import { ref } from 'vue'
import { useAPI } from './useAPI'

const users = ref<User[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

export function useUser() {

    const { request } = useAPI()

    async function fetchUsers() {

        loading.value = true
        error.value = null

        try {
            users.value = await request<User[]>(
                '/api/shelf/recipients'
            )
        } catch (err) {
            users.value = []
            error.value = err instanceof Error
                ? err.message
                : 'An unknown error occurred'
        } finally {
            loading.value = false
        }
    }

    return {
        users,
        loading,
        error,
        fetchUsers
    }
}