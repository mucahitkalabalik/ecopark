<template>
  <div>
    <v-row class="mb-4 align-center">
      <v-col cols="12">
        <v-sheet class="d-flex align-center pa-3">
          <v-icon class="me-3" size="36" color="secondary">mdi-timeline</v-icon>
          <div><h2 class="mb-0">İş Akışı</h2></div>
        </v-sheet>
      </v-col>
    </v-row>

    <v-card class="pa-4">
      <v-select v-model="selectedUser" :items="users" item-title="name" item-value="_id" label="Kullanıcı seç" clearable />
      <v-divider class="my-4" />
      <v-btn color="primary" @click="loadTasks">Yenile</v-btn>
      <v-table class="mt-3">
        <thead>
          <tr>
            <th>İsim</th>
            <th>Görev</th>
            <th>Durum</th>
            <th>Not</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in filteredTasks" :key="t._id">
            <td>{{ t.userId.name }}</td>
            <td>{{ t.templateId?.title }}</td>
            <td>{{ t.status }}</td>
            <td>{{ t.note }}</td>
          </tr>
        </tbody>
      </v-table>
    </v-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../services/api'

const users = ref([])
const tasks = ref([])
const selectedUser = ref(null)

const filteredTasks = computed(() => {
  if (!selectedUser.value) return tasks.value
  return tasks.value.filter(t => t.userId?._id === selectedUser.value)
})

async function loadUsers() {
  const res = await api.get('/users')
  users.value = res.data
}

async function loadTasks() {
  const res = await api.get('/tasks')
  tasks.value = res.data
}

onMounted(async () => {
  await loadUsers()
  await loadTasks()
})
</script>

<style scoped></style>