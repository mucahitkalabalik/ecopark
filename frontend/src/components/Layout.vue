<template>
  <v-app>
    <!-- DESKTOP LEFT NAV -->
    <v-btn
      to="/stock-report"
      v-if="auth.isAuthenticated && ['satis'].includes(auth.user?.role)"
      >stok bildir</v-btn
    >
    <v-navigation-drawer
      v-if="
        auth.isAuthenticated &&
        ['admin', 'yonetici', 'patron'].includes(auth.user?.role)
      "
      v-model="drawer"
      width="260"
      :mini-variant="mini"
      class="d-none d-md-flex"
      style="display: flex; flex-direction: column"
    >
      <v-list>
        <v-list-item>
          <v-list-item-content v-if="!mini" class="d-flex">
            <v-icon class="mr-3" large color="secondary">mdi-leaf</v-icon>
            <v-list-item-title class="text-h6">ECOPARK PANEL</v-list-item-title>
          </v-list-item-content>
        </v-list-item>

        <v-divider />

        <v-list-item
          v-if="auth.isAuthenticated"
          to="/tasks"
          tag="router-link"
          prepend-icon="mdi-clipboard-check"
        >
          <v-list-item-title>Görevler</v-list-item-title>
        </v-list-item>

        <v-list-item
          v-if="
            auth.isAuthenticated &&
            ['kasiyer', 'depo', 'satis'].includes(auth.user?.role)
          "
          to="/stock-report"
          tag="router-link"
          prepend-icon="mdi-warehouse"
        >
          <v-list-item-title>Stok Bildir</v-list-item-title>
        </v-list-item>

        <v-list-item
          v-if="auth.isAuthenticated && isAdmin"
          to="/task-templates"
          tag="router-link"
          prepend-icon="mdi-file-tree"
        >
          <v-list-item-title>Şablonlar</v-list-item-title>
        </v-list-item>

        <v-list-item
          v-if="auth.isAuthenticated && isAdmin"
          to="/brands"
          tag="router-link"
          prepend-icon="mdi-tag"
        >
          <v-list-item-title>Markalar</v-list-item-title>
        </v-list-item>

        <v-list-item
          v-if="
            auth.isAuthenticated &&
            ['admin', 'yonetici', 'patron'].includes(auth.user?.role)
          "
          to="/stock-issues"
          tag="router-link"
          prepend-icon="mdi-clipboard-list"
        >
          <v-list-item-title>Stok Eksikleri</v-list-item-title>
        </v-list-item>

        <v-list-item
          v-if="auth.isAuthenticated && isAdmin"
          to="/users"
          tag="router-link"
          prepend-icon="mdi-account-group"
        >
          <v-list-item-title>Kullanıcılar</v-list-item-title>
        </v-list-item>

        <v-list-item
          v-if="auth.isAuthenticated && isAdmin"
          to="/workflow"
          tag="router-link"
          prepend-icon="mdi-timeline"
        >
          <v-list-item-title>İş Akışı</v-list-item-title>
        </v-list-item>

        <v-list-item
          v-if="auth.isAuthenticated && isAdmin"
          to="/reports"
          tag="router-link"
          prepend-icon="mdi-chart-bar"
        >
          <v-list-item-title>Raporlama</v-list-item-title>
        </v-list-item>
      </v-list>

      <div style="margin-top: auto; padding: 12px">
        <v-divider />
        <v-btn text color="error" block @click="doLogout">
          <v-icon left>mdi-logout</v-icon>
          Çıkış
        </v-btn>
      </div>
    </v-navigation-drawer>

    <v-divider class="d-none d-md-flex" />
    <div class="d-none d-md-flex" style="flex-direction: column">
      <v-spacer />
    </div>

    <!-- MOBILE APP BAR -->
    <v-app-bar
      app
      class="px-3 d-md-none"
      v-if="
        auth.isAuthenticated &&
        ['admin', 'yonetici', 'patron'].includes(auth.user?.role)
      "
    >
      <v-btn icon @click="drawer = !drawer">
        <v-icon>mdi-menu</v-icon>
      </v-btn>
      <v-app-bar-title>ECOPARK PANEL</v-app-bar-title>
      <v-spacer />
      <v-menu>
        <template #activator="{ props }">
          <v-btn icon v-bind="props" style="margin: 5px 5px 0 5px">
            <v-icon>mdi-dots-vertical</v-icon>
          </v-btn>
        </template>
        <v-list>
          <v-list-item v-if="auth.isAuthenticated">
            <v-list-item-content>
              <v-list-item-title class="text-subtitle-1">{{
                auth.user?.name
              }}</v-list-item-title>
              <v-list-item-subtitle class="text-caption">{{
                auth.user?.role
              }}</v-list-item-subtitle>
            </v-list-item-content>
          </v-list-item>
          <v-divider />
          <v-list-item @click="toggleTheme">
            <v-list-item-icon>
              <v-icon>{{
                currentTheme === "light"
                  ? "mdi-weather-sunny"
                  : "mdi-weather-night"
              }}</v-icon>
            </v-list-item-icon>
            <v-list-item-title>Tema değiştir</v-list-item-title>
          </v-list-item>
          <v-list-item v-if="auth.isAuthenticated" @click="doLogout">
            <v-list-item-icon>
              <v-icon>mdi-logout</v-icon>
            </v-list-item-icon>
            <v-list-item-title>Çıkış</v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </v-app-bar>

    <!-- MOBILE DRAWER -->

    <v-navigation-drawer
      v-if="
        auth.isAuthenticated && ['kasiyer', 'depo'].includes(auth.user?.role)
      "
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
          v-if="
            auth.isAuthenticated &&
            ['kasiyer', 'depo'].includes(auth.user?.role)
          "
          to="/stock-report"
          tag="router-link"
          prepend-icon="mdi-warehouse"
        >
          Stok Bildir
        </v-list-item>

        <v-list-item
          v-if="auth.isAuthenticated && isAdmin"
          to="/task-templates"
          tag="router-link"
          prepend-icon="mdi-file-tree"
        >
          Şablonlar
        </v-list-item>

        <v-list-item
          v-if="auth.isAuthenticated && isAdmin"
          to="/brands"
          tag="router-link"
          prepend-icon="mdi-tag"
        >
          Markalar
        </v-list-item>

        <v-list-item
          v-if="
            auth.isAuthenticated &&
            ['admin', 'yonetici', 'patron'].includes(auth.user?.role)
          "
          to="/stock-issues"
          tag="router-link"
          prepend-icon="mdi-clipboard-list"
        >
          Stok Eksikleri
        </v-list-item>

        <v-list-item
          v-if="auth.isAuthenticated && isAdmin"
          to="/users"
          tag="router-link"
          prepend-icon="mdi-account-group"
        >
          Kullanıcılar
        </v-list-item>

        <v-list-item
          v-if="auth.isAuthenticated && isAdmin"
          to="/workflow"
          tag="router-link"
          prepend-icon="mdi-timeline"
        >
          İş Akışı
        </v-list-item>

        <v-list-item
          v-if="auth.isAuthenticated && isAdmin"
          to="/reports"
          tag="router-link"
          prepend-icon="mdi-chart-bar"
        >
          Raporlama
        </v-list-item>
      </v-list>
      <div style="margin-top: auto; padding: 12px">
        <v-divider />
        <v-btn text color="error" block @click="doLogout">
          <v-icon left>mdi-logout</v-icon>
          Çıkış
        </v-btn>
      </div>
    </v-navigation-drawer>
    <v-btn class="mt-2 ml-2" icon @click="drawer = !drawer">
      <v-icon>mdi-menu</v-icon>
    </v-btn>
    <!-- DESKTOP TOP BAR (left menu button + dropdown) -->

    <v-sheet
      v-if="auth.isAuthenticated"
      class="pa-3 mb-3 d-flex align-center"
      elevation="0"
      style="border-bottom: 1px solid rgba(0, 0, 0, 0.04)"
    >
      <v-icon class="me-3" color="secondary">mdi-account-circle</v-icon>
      <div>
        <div class="text-subtitle-1">{{ auth.user?.name }}</div>
        <div class="text-caption text--secondary">{{ auth.user?.role }}</div>
      </div>
    </v-sheet>

    <!-- MAIN CONTENT -->
    <v-main style="--v-layout-top: 0px">
      <v-container fluid>
        <slot />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
import { ref, computed } from "vue";
import { useAuthStore } from "../stores/auth";
import { useRouter } from "vue-router";
import { useTheme } from "vuetify";

const auth = useAuthStore();
const router = useRouter();
const drawer = ref(true);
const mini = ref(false);
const isAdmin = computed(() => auth.user?.role === "admin");

const vuetifyTheme = useTheme();
const currentTheme = computed(
  () => vuetifyTheme.global?.name?.value || "light"
);

function toggleTheme() {
  const name = vuetifyTheme.global?.name?.value || "light";
  vuetifyTheme.global.name.value = name === "light" ? "dark" : "light";
}

function doLogout() {
  auth.logout();
  router.push("/login");
}

// expose reactive state so parent can toggle the drawer
defineExpose({ drawer, mini });
</script>

<style scoped></style>
