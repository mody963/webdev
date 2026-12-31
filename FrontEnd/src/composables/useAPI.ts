import { useRouter } from 'vue-router'
import { useAuth } from './useAuth'

const API_BASE = 'http://localhost:3000'

export function useAPI() {

    const { token, logout } = useAuth()
    const router = useRouter()

    async function request<T>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<T> {

        const headers = new Headers(options.headers)

        headers.set('Content-Type', 'application/json')

        if (token.value) {
            headers.set('Authorization', `Bearer ${token.value}`)
        }

        const response = await fetch(`${API_BASE}${endpoint}`, {
            ...options,
            headers
        })

        if (response.status === 401) {
            logout()
            router.push('/login')
            throw new Error('Session expired')
        }

        if (!response.ok) {
            throw new Error(`Server responded with status: ${response.status}`)
        }

        if (response.status === 204) {
            return undefined as T
        }

        return response.json()
    }

    return { request }
}