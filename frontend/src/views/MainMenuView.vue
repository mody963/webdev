<script setup lang="ts">
import { useAuth } from '../composables/useAuth'

const { isLoggedIn } = useAuth()
</script>


<template>
  <main>
    <h1>Main Menu</h1>

    <p v-if="isLoggedIn">You are logged in.</p>
    <p v-else>Please log in.</p>

    <hr>

    <p>
      <RouterLink to="/group-orders">
        Grouporder
      </RouterLink>
      <br>

      <RouterLink to="/the-shelf">
        The shelf
      </RouterLink>
      <br>

      <RouterLink to="/tastings">
        Tastings
      </RouterLink>
      <br>

      <RouterLink to="/the-grinder-and-the-scale">
        The Grinders And The Scales
      </RouterLink>
      <br>
    </p>
  </main>
</template>