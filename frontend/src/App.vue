<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import { watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from './composables/useAuth'

const router = useRouter()
const { isLoggedIn, logout } = useAuth()

watch(isLoggedIn, (loggedIn) => {
  if (!loggedIn) {
    router.push('/login')
  }
})
</script>

<template>
  <div class="page-container">
    <!-- Global Navigation Bar -->
    <nav class="nav-bar">
      <ul class="nav-bar">
        <li>
          <RouterLink to="/">Home</RouterLink>
        </li>
        <li>
          <RouterLink to="/group-orders">Group Orders</RouterLink>
        </li>
        <li>
          <RouterLink to="/tastings">Tastings</RouterLink>
        </li>
        <li>
          <RouterLink to="/the-shelf">The Shelf</RouterLink>
        </li>
        <li>
          <RouterLink to="/the-grinder-and-the-scale">The Grinders And The Scales</RouterLink>
        </li>
        <li class="right">
          <RouterLink to="/about">About</RouterLink>
        </li>
        <li>
          <RouterLink v-if="!isLoggedIn" to="/login">
            Login
          </RouterLink>
          <a v-else href="#" @click.prevent="logout">
            Logout
          </a>
        </li>
      </ul>
    </nav>

    <RouterView />
  </div>
</template>

<style scoped>
.page-container {
  max-width: 900px;
  margin: 0 auto;
  width: 100%;
}
</style>