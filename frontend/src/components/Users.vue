<template>
  <div>
  <v-row class="mb-4 align-center">
    <v-col cols="12">
      <v-sheet class="d-flex align-center pa-3">
        <v-icon class="me-3" size="36" color="secondary">mdi-account-group</v-icon>
        <div><h2 class="mb-0">Kullanıcılar (Admin)</h2></div>
      </v-sheet>
    </v-col>
  </v-row>
  <div>

    <v-card v-if="canCreate" class="mb-4 pa-3">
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
              <v-autocomplete v-model="form.managerId" :items="users" item-title="name" item-value="_id" label="Yönetici (opsiyonel)" clearable />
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



    <v-card v-if="canCreate" class="mb-4 pa-3">
      <v-card-title>Toplu Yönetici Ata</v-card-title>
      <v-row>
        <v-col cols="12" sm="6">
          <v-autocomplete v-model="selectedUserIds" :items="users" item-title="name" item-value="_id" label="Kullanıcıları seç" multiple chips clearable />
        </v-col>
        <v-col cols="12" sm="4">
          <v-autocomplete v-model="bulkManagerId" :items="users" item-title="name" item-value="_id" label="Yönetici seç" clearable />
        </v-col>
        <v-col cols="12" sm="2" class="d-flex align-center">
          <v-btn color="primary" @click="assignManager" :loading="bulkLoading">Ata</v-btn>
        </v-col>
      </v-row>
      <v-alert v-if="bulkError" type="error" dense class="mt-2">{{ bulkError }}</v-alert>
      <v-alert v-if="bulkSuccess" type="success" dense class="mt-2">{{ bulkSuccess }}</v-alert>
    </v-card>

    <H3 class="my-2">KULLANICI LİSTESİ</H3>
    <v-data-table
      :items="users"
      :headers="headers"
      item-key="_id"
      :items-per-page="10"
      class="elevation-1"
    >
      <template #item.name="{ item }">
        {{ item.name }}
      </template>

      <template #item.email="{ item }">
        {{ item.email }}
      </template>

      <template #item.role="{ item }">
        {{ item.role }}
      </template>

      <template #item.manager="{ item }">
        {{ item.managerId?.name || '—' }}
      </template>

      <template #item.actions="{ item }">
        <div class="d-flex justify-end">
          <v-btn icon small color="primary" class="me-2" @click="openEdit(item)">
            <v-icon>mdi-pencil</v-icon>
          </v-btn>
          <v-btn icon small color="warning" class="me-2" @click="resetUser(item)">
            <v-icon>mdi-lock-reset</v-icon>
          </v-btn>
          <v-btn icon small color="error" @click="remove(item)">
            <v-icon>mdi-delete</v-icon>
          </v-btn>
        </div>
      </template>

      <template #no-data>
        Kullanıcı bulunamadı.
      </template>
    </v-data-table>
  </div>
</div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useAuthStore } from '../stores/auth'
import api from '../services/api'

const users = ref([])
const loading = ref(false)
const error = ref('')
const success = ref('')
const bulkLoading = ref(false)
const bulkError = ref('')
const bulkSuccess = ref('')
const selectedUserIds = ref([])
const bulkManagerId = ref(null)

const roles = ['admin', 'kasiyer', 'depo', 'satis', 'yonetici', 'patron']

const form = reactive({ name: '', email: '', password: '', role: 'kasiyer', managerId: null })

const headers = [
  { title: 'İsim', value: 'name' },
  { title: 'Email', value: 'email' },
  { title: 'Rol', value: 'role' },
  { title: 'Yönetici', value: 'manager' },
  { title: 'İşlemler', value: 'actions', sortable: false, align: 'end' },
]

const auth = useAuthStore()
const canCreate = computed(() => auth.user?.role === 'admin' || auth.user?.role === 'patron')

async function assignManager() {
  bulkError.value = ''
  bulkSuccess.value = ''
  if (!bulkManagerId.value || !selectedUserIds.value.length) {
    bulkError.value = 'Lütfen yönetici ve en az bir kullanıcı seçin.'
    return
  }
  bulkLoading.value = true
  try {
    const res = await api.post('/users/assign-manager', { managerId: bulkManagerId.value, userIds: selectedUserIds.value })
    bulkSuccess.value = `Güncellendi: ${res.data.modifiedCount || 0}`
    selectedUserIds.value = []
    bulkManagerId.value = null
    await load()
  } catch (err) {
    bulkError.value = err.response?.data?.message || err.message
  } finally { bulkLoading.value = false }
}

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
    const body = { name: form.name, email: form.email, password: form.password, role: form.role, managerId: form.managerId }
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
  form.managerId = null
  error.value = ''
  success.value = ''
}

async function resetUser(item) {
  error.value = ''
  success.value = ''
  if (!confirm(`${item.name} kullanıcısının şifresini sıfırlamak istiyor musunuz?`)) return
  try {
    const res = await api.post(`/users/${item._id}/reset`)
    success.value = res.data?.message || 'Şifre sıfırlandı'
    await load()
  } catch (err) {
    error.value = err.response?.data?.message || err.message
  }
}

onMounted(load)
</script>

<style scoped></style>
