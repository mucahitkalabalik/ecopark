<template>
  <div>
    <h2>Kullanıcılar (Admin)</h2>

    <v-card class="mb-4 pa-3">
      <v-form @submit.prevent="createUser">
        <v-row>
          <v-col cols="12" sm="4">
            <v-text-field v-model="form.name" label="İsim" required />
          </v-col>
          <v-col cols="12" sm="4">
            <v-text-field v-model="form.email" label="Email" required />
          </v-col>
          <v-col cols="12" sm="4">
            <v-select v-model="form.role" :items="roles" label="Rol" required />
          </v-col>
        </v-row>

        <v-row>
          <v-col cols="12" sm="6">
            <v-text-field v-model="form.password" label="Şifre" type="password" required />
          </v-col>
          <v-col cols="12" sm="6" class="d-flex align-center">
            <v-btn color="primary" type="submit" :loading="loading">Kullanıcı Ekle</v-btn>
            <v-btn class="ml-2" text @click="resetForm">Sıfırla</v-btn>
          </v-col>
        </v-row>

        <v-alert v-if="error" type="error" dense class="mt-2">{{ error }}</v-alert>
        <v-alert v-if="success" type="success" dense class="mt-2">{{ success }}</v-alert>
      </v-form>
    </v-card>

    <v-row class="mb-2">
      <v-col>
        <v-btn color="primary" @click="load">Yenile</v-btn>
      </v-col>
    </v-row>

    <v-list>
      <v-list-item v-for="u in users" :key="u._id">
        <v-list-item-content>
          <v-list-item-title>{{ u.name }} ({{ u.email }})</v-list-item-title>
          <v-list-item-subtitle>{{ u.role }}</v-list-item-subtitle>
        </v-list-item-content>
      </v-list-item>
    </v-list>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import api from '../services/api'

const users = ref([])
const loading = ref(false)
const error = ref('')
const success = ref('')

const roles = ['admin', 'kasiyer', 'depo', 'satis']

const form = reactive({ name: '', email: '', password: '', role: 'kasiyer' })

async function load() {
  try {
    const res = await api.get('/users')
    users.value = res.data
  } catch (err) {
    error.value = err.response?.data?.message || err.message
  }
}

async function createUser() {
  error.value = ''
  success.value = ''
  if (!form.name || !form.email || !form.password || !form.role) {
    error.value = 'Tüm alanları doldurun.'
    return
  }
  loading.value = true
  try {
    const body = { name: form.name, email: form.email, password: form.password, role: form.role }
    await api.post('/users', body)
    success.value = 'Kullanıcı oluşturuldu.'
    resetForm()
    await load()
  } catch (err) {
    error.value = err.response?.data?.message || err.message
  } finally {
    loading.value = false
  }
}

function resetForm() {
  form.name = ''
  form.email = ''
  form.password = ''
  form.role = 'kasiyer'
  error.value = ''
  success.value = ''
}

onMounted(load)
</script>

<style scoped></style>
