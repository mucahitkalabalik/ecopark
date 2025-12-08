<template>
  <div>
    <v-row>
      <v-col>
        <h2>Görevler</h2>
      </v-col>
    </v-row>

    <v-row class="mb-3">
      <v-col cols="12" sm="4">
        <v-btn color="primary" @click="load">Yenile</v-btn>
      </v-col>

      <v-col cols="12" sm="8" v-if="isAdmin">
        <v-row>
          <v-col cols="12" sm="5">
            <v-select :items="usersList" item-title="name" item-value="_id" v-model="selectedUser" label="Kullanıcı seç (admin)" clearable />
          </v-col>
          <v-col cols="12" sm="3">
            <v-text-field v-model="weekStartDate" label="Hafta başlangıç tarihi" type="date" />
          </v-col>
          <v-col cols="12" sm="4" class="d-flex align-center">
            <v-btn color="secondary" @click="generateWeekly" :loading="genLoading">Haftalık Oluştur</v-btn>
            <v-spacer />
            <v-btn text @click="selectedUser = null; load()">Tümü</v-btn>
          </v-col>
        </v-row>
        <v-alert v-if="genError" type="error" dense class="mt-2">{{ genError }}</v-alert>
        <v-alert v-if="genSuccess" type="success" dense class="mt-2">{{ genSuccess }}</v-alert>
      </v-col>
      <v-col cols="12" sm="12">
        <v-card class="pa-3 mb-4">
          <h3>Yeni Görev Oluştur</h3>
          <v-row>
            <v-col cols="12" sm="4">
              <v-select :items="templatesList" item-title="title" item-value="_id" v-model="newTask.templateId" label="Şablon" required />
            </v-col>
            <v-col cols="12" sm="4" v-if="isAdmin">
              <v-select :items="usersList" item-title="name" item-value="_id" v-model="newTask.userId" label="Atanacak kullanıcı" clearable />
            </v-col>
            <v-col cols="12" sm="3">
              <v-text-field v-model="newTask.date" label="Görev günü" type="date" />
            </v-col>
            <v-col cols="12" sm="1" class="d-flex align-center">
              <v-btn color="primary" @click="createTask" :loading="creating">Oluştur</v-btn>
            </v-col>
            <v-col cols="12">
              <v-textarea v-model="newTask.note" label="Not (opsiyonel)" rows="2" />
            </v-col>
          </v-row>
          <v-alert v-if="createError" type="error" dense class="mt-2">{{ createError }}</v-alert>
        </v-card>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12">
        <div v-for="(dayTasks, day) in groupedTasks" :key="day" class="mb-4">
          <h4>{{ day }}</h4>
          <v-list two-line>
            <v-list-item v-for="t in dayTasks" :key="t._id">
              <v-list-item-content>
                <v-list-item-title>{{ t.templateId?.title || '—' }}</v-list-item-title>
                <v-list-item-subtitle>{{ t.status }} - {{ t.date ? new Date(t.date).toLocaleDateString() : '' }}</v-list-item-subtitle>
              </v-list-item-content>
              <v-list-item-action>
                <v-btn small color="success" @click="openComplete(t)" :disabled="t.status==='done'">Tamamla</v-btn>
              </v-list-item-action>
              <v-dialog v-model="completeDialog" max-width="400">
                <v-card>
                  <v-card-title>Görev Tamamla</v-card-title>
                  <v-card-text>
                    <div v-if="currentTask">
                      <div><strong>{{ currentTask.templateId?.title }}</strong></div>
                      <div class="mb-2">{{ currentTask.templateId?.description }}</div>
                      <v-textarea v-model="completeNote" label="Not (opsiyonel)" rows="2" />
                    </div>
                    <v-alert v-if="completeError" type="error" dense class="mt-2">{{ completeError }}</v-alert>
                  </v-card-text>
                  <v-card-actions>
                    <v-spacer />
                    <v-btn color="primary" @click="submitComplete" :loading="completeLoading">Kaydet</v-btn>
                    <v-btn text @click="closeComplete">İptal</v-btn>
                  </v-card-actions>
                </v-card>
              </v-dialog>
            </v-list-item>
          </v-list>
        </div>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import api from '../services/api'
import { useAuthStore } from '../stores/auth'

const tasks = ref([])
const usersList = ref([])
const templatesList = ref([])
const selectedUser = ref(null)
const weekStartDate = ref('')
const genLoading = ref(false)
const genError = ref('')
const genSuccess = ref('')
const creating = ref(false)
const createError = ref('')

const newTask = ref({ templateId: null, userId: null, weekStartDate: '', date: '', note: '' })

const auth = useAuthStore()
const isAdmin = computed(() => auth.user?.role === 'admin')

async function load() {
  try {
    let url = '/tasks'
    if (isAdmin.value && selectedUser.value) {
      url += `?userId=${selectedUser.value}`
    }
    const res = await api.get(url)
    tasks.value = res.data
  } catch (err) {
    console.error(err)
  }
}

async function loadUsers() {
  try {
    const res = await api.get('/users')
    usersList.value = res.data
  } catch (err) {
    console.error('users load error', err)
  }
}

async function loadTemplates() {
  try {
    const res = await api.get('/task-templates')
    templatesList.value = res.data
  } catch (err) {
    console.error('templates load error', err)
  }
}

async function createTask() {
  createError.value = ''
  if (!newTask.value.templateId) {
    createError.value = 'Şablon seçin.'
    return
  }
  if (!newTask.value.date) {
    createError.value = 'Gün seçin.'
    return
  }
  // if admin not assigning, backend will set userId to current user
  creating.value = true
  try {
    const body = { templateId: newTask.value.templateId, userId: newTask.value.userId, weekStartDate: newTask.value.weekStartDate, date: newTask.value.date, note: newTask.value.note }
    await api.post('/tasks', body)
    // reset
    newTask.value = { templateId: null, userId: null, weekStartDate: '', date: '', note: '' }
    await load()
  } catch (err) {
    createError.value = err.response?.data?.message || err.message
  } finally {
    creating.value = false
  }
}

async function generateWeekly() {
  genError.value = ''
  genSuccess.value = ''
  if (!weekStartDate.value) {
    genError.value = 'Lütfen hafta başlangıç tarihini seçin.'
    return
  }
  genLoading.value = true
  try {
    const body = { weekStartDate: weekStartDate.value }
    const res = await api.post('/tasks/generate-weekly', body)
    genSuccess.value = `Oluşturuldu: ${res.data.createdCount || 0} görev`;
    await load()
  } catch (err) {
    genError.value = err.response?.data?.message || err.message
  } finally {
    genLoading.value = false
  }
}

async function complete(id) {
  try {
    await api.put(`/tasks/${id}/complete`, {})
    await load()
  } catch (err) {
    console.error(err)
  }
}

// Completion dialog state and handlers (used by template)
const completeDialog = ref(false)
const currentTask = ref(null)
const completeNote = ref('')
const completeError = ref('')
const completeLoading = ref(false)

function openComplete(task) {
  currentTask.value = task
  completeNote.value = task.note || ''
  completeError.value = ''
  completeDialog.value = true
}

function closeComplete() {
  completeDialog.value = false
  currentTask.value = null
  completeNote.value = ''
  completeError.value = ''
}

async function submitComplete() {
  if (!currentTask.value) return
  completeLoading.value = true
  completeError.value = ''
  try {
    const res = await api.put(`/tasks/${currentTask.value._id}/complete`, { note: completeNote.value })
    // replace/update task in tasks list
    await load()
    completeDialog.value = false
  } catch (err) {
    completeError.value = err.response?.data?.message || err.message
  } finally {
    completeLoading.value = false
  }
}

const groupedTasks = computed(() => {
  // { '2025-12-08': [task, ...], ... }
  const groups = {}
  for (const t of tasks.value) {
    const key = t.date ? new Date(t.date).toLocaleDateString() : 'Tarihsiz'
    if (!groups[key]) groups[key] = []
    groups[key].push(t)
  }
  return groups
})

onMounted(async () => {
  if (isAdmin.value) await loadUsers()
  await loadTemplates()
  await load()
})
</script>

<style scoped></style>
