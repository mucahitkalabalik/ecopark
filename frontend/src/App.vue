<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth'
import Layout from './components/Layout.vue'
import { useTheme } from 'vuetify'

const auth = useAuthStore()
const router = useRouter()

const vuetifyTheme = useTheme()
const currentTheme = computed(() => vuetifyTheme.global?.name?.value || 'light')

function onClick () {
  const name = vuetifyTheme.global?.name?.value || 'light'
  vuetifyTheme.global.name.value = name === 'light' ? 'dark' : 'light'
}

function logout () {
  auth.logout()
  router.push('/login')  
}
</script>

<template>
  <Layout>
    <template #actions>
      <v-btn 
        :prepend-icon="currentTheme === 'light' ? 'mdi-weather-sunny' : 'mdi-weather-night'" 
        text 
        slim 
        @click="onClick"
      />
      <v-btn 
        v-if="auth.isAuthenticated" 
        text 
        @click="logout"
      >
        Çıkış
      </v-btn>
    </template>

    <router-view />
  </Layout>
</template>