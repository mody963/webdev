<script setup lang="ts">

import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { login } = useAuth()

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function handleLogin() {

    loading.value = true
    error.value = ''

    try {
        await login(email.value, password.value)
        router.push('/')
    } catch (err) {
        error.value = err instanceof Error
            ? err.message
            : 'An unknown error occurred'
    } finally {
        loading.value = false
    }
}

</script>

<template>
    <div>
        <h1>Login</h1>

        <form @submit.prevent="handleLogin">

            <div>
                <label for="email">Email</label>
                <input
                    id="email"
                    v-model="email"
                    type="email"
                    required
                />
            </div>

            <div>
                <label for="password">Password</label>
                <input
                    id="password"
                    v-model="password"
                    type="password"
                    required
                />
            </div>

            <button type="submit" :disabled="loading">
                {{ loading ? 'Logging in...' : 'Login' }}
            </button>

            <p v-if="error">{{ error }}</p>

        </form>
    </div>
</template>