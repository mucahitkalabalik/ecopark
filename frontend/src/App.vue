<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth'
import Layout from './components/Layout.vue'
import { useTheme } from 'vuetify'

const auth = useAuthStore()
const router = useRouter()

const vuetifyTheme = useTheme()
const currentTheme = computed(() => vuetifyTheme.global?.name?.value || 'light')

const layout = ref(null)

function toggleNav() {
  if (!layout.value) return
  // `drawer` is a ref exposed by Layout.vue
  // exposed refs are unwrapped on the component proxy, toggle boolean directly
  layout.value.drawer = !layout.value.drawer
}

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
  <Layout ref="layout">
    <template #actions>
      <v-btn icon text @click="toggleNav" title="Toggle navigation">
        <v-icon>mdi-menu</v-icon>
      </v-btn>
    </template>

    <router-view />
  </Layout>
</template>