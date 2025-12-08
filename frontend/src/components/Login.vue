<template>
  <div class="login-wrapper">
    <v-container class="fill-height" fluid>
      <v-row align="center" justify="center">
        <v-col cols="12" sm="8" md="4">
          <v-card class="pa-6 elevation-10 login-card">
            <v-card-title class="text-h5 font-weight-bold text-center mb-4">
              Giriş Yap
            </v-card-title>

            <v-card-text>
              <v-text-field
                v-model="email"
                label="Kullanıcı Adı"
                prepend-inner-icon="mdi-email"
                variant="outlined"
                density="comfortable"
              />

              <v-text-field
                v-model="password"
                label="Şifre"
                type="password"
                prepend-inner-icon="mdi-lock"
                variant="outlined"
                density="comfortable"
              />

              <v-alert
                v-if="error"
                type="error"
                variant="tonal"
                class="mt-2"
              >
                {{ error }}
              </v-alert>
            </v-card-text>

            <v-card-actions class="d-flex justify-end">
              <v-btn
                color="primary"
                size="large"
                block
                variant="tonal"
                @click="submit"
              >
                Giriş Yap
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>


<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()
const email = ref('')
const password = ref('')
const error = ref('')

async function submit() {
  error.value = ''
  const res = await auth.login(email.value.trim(), password.value)
  if (!res.ok) {
    error.value = res.message || 'Giriş başarısız'
  } else {
    email.value = ''
    password.value = ''
    router.push('/tasks')
  }
}
</script>

<style scoped>
.login-wrapper {
  height: 100vh;
  display: flex;
  align-items: center;
}

.login-card {
  border-radius: 16px;
}
</style>
