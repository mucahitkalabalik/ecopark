<template>
  <v-app>
    <!-- APP BAR -->
    <v-app-bar class="px-3">
      <!-- Mobile menu button -->
      <v-btn
        icon
        class="mr-2 d-md-none"
        @click="drawer = !drawer"
      >
        <v-icon>mdi-menu</v-icon>
      </v-btn>

      <v-app-bar-title>ECOPARK PANEL</v-app-bar-title>

      <v-spacer></v-spacer>

      <!-- Desktop Menu -->
      <template v-if="auth.isAuthenticated">
        <v-btn
          class="d-none d-md-flex"
          text
          to="/tasks"
          tag="router-link"
        >
          Görevler
        </v-btn>
        <v-btn
          v-if="auth.user?.role === 'admin'"
          class="d-none d-md-flex"
          text
          to="/task-templates"
          tag="router-link"
        >
          Şablonlar
        </v-btn>
        <v-btn
          v-if="auth.user?.role === 'admin'"
          class="d-none d-md-flex"
          text
          to="/users"
          tag="router-link"
        >
          Kullanıcılar
        </v-btn>
        <v-btn
          v-if="auth.user?.role === 'admin'"
          class="d-none d-md-flex"
          text
          to="/workflow"
          tag="router-link"
        >
          İş Akışı
        </v-btn>
        <v-btn
          v-if="auth.user?.role === 'admin'"
          class="d-none d-md-flex"
          text
          to="/reports"
          tag="router-link"
        >
          Raporlama
        </v-btn>
      </template>

      <slot name="actions" />
    </v-app-bar>

    <!-- MOBILE DRAWER -->
    <v-navigation-drawer
      v-model="drawer"
      temporary
      class="d-md-none"
    >
      <v-list>
        <v-list-item
          v-if="auth.isAuthenticated"
          to="/tasks"
          tag="router-link"
          prepend-icon="mdi-clipboard-check"
        >
          Görevler
        </v-list-item>
        <v-list-item
          v-if="auth.isAuthenticated && auth.user?.role === 'admin'"
          to="/task-templates"
          tag="router-link"
          prepend-icon="mdi-file-tree"
        >
          Şablonlar
        </v-list-item>
        <v-list-item
          v-if="auth.isAuthenticated && auth.user?.role === 'admin'"
          to="/users"
          tag="router-link"
          prepend-icon="mdi-account-group"
        >
          Kullanıcılar
        </v-list-item>
        <v-list-item
          v-if="auth.isAuthenticated && auth.user?.role === 'admin'"
          to="/workflow"
          tag="router-link"
          prepend-icon="mdi-timeline"
        >
          İş Akışı
        </v-list-item>
        <v-list-item
          v-if="auth.isAuthenticated && auth.user?.role === 'admin'"
          to="/reports"
          tag="router-link"
          prepend-icon="mdi-chart-bar"
        >
          Raporlama
        </v-list-item>
      </v-list>
    </v-navigation-drawer>

    <!-- MAIN CONTENT -->
    <v-main>
      <v-container>
        <slot />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
import { ref } from "vue";
import { useAuthStore } from "../stores/auth";

const auth = useAuthStore();
const drawer = ref(false);
</script>

<style scoped>
</style>
