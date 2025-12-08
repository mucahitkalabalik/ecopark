<template>
  <div>
    <h2>İş Akışı (Admin)</h2>
    <v-select v-model="selectedUser" :items="users" item-title="name" item-value="_id" label="Kullanıcı seç" clearable />
    <v-divider class="my-4" />
    <v-btn color="primary" @click="loadTasks">Yenile</v-btn>
    <v-table>
      <thead>
        <tr>
          <th>Tarih</th>
          <th>Görev</th>
          <th>Durum</th>
          <th>Not</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="t in filteredTasks" :key="t._id">
          <td>{{ t.date ? new Date(t.date).toLocaleDateString() : '' }}</td>
          <td>{{ t.templateId?.title }}</td>
          <td>{{ t.status }}</td>
          <td>{{ t.note }}</td>
        </tr>
      </tbody>
    </v-table>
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