import { ref, computed } from 'vue'

const token = ref(localStorage.getItem('auth_token') || '')
const userRole = ref(localStorage.getItem('user_role') || '')
const userId = ref(Number(localStorage.getItem('user_id') || 0))

export function useAuth() {

    const isLoggedIn = computed(() => !!token.value) // Lege string = false, string = true
    const isAdmin = computed(() => userRole.value === 'admin')

    async function login(email: string, password: string) {

        const response = await fetch('http://localhost:3000/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        })

        if (!response.ok) {
            throw new Error('Invalid email or password')
        }

        const data = await response.json()

        token.value = data.token
        userRole.value = data.user.role
        userId.value = data.user.id

        localStorage.setItem('auth_token', data.token)
        localStorage.setItem('user_role', data.user.role)
        localStorage.setItem('user_id', String(data.user.id))
    }

    function logout() {

        token.value = ''
        userRole.value = ''
        userId.value = 0

        localStorage.removeItem('auth_token')
        localStorage.removeItem('user_role')
        localStorage.removeItem('user_id')
    }

    return {
        token,
        userRole,
        userId,
        isLoggedIn,
        isAdmin,
        login,
        logout
    }
}