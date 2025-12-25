<template>
  <div>
  <v-row class="mb-4 align-center">
    <v-col cols="12">
      <v-sheet class="d-flex align-center pa-3">
        <v-icon class="me-3" size="36" color="secondary">mdi-clipboard-check</v-icon>
        <div><h2 class="mb-0">Görevler</h2></div>
      </v-sheet>
    </v-col>
  </v-row>

  <v-card class="elevation-8">
    <v-row class="mb-3" v-if="isAdmin">
      <!-- <v-col cols="4" lg="4" class="my-2">
            <v-btn color="primary" @click="load">Yenile</v-btn>
          </v-col> -->
          <v-col cols="4" lg="10" offset-lg="1" class="mt-10">
            <v-card class=" my-5 elevation-8">
              <v-card-title class="text-center">
                   Tarihler Arasında Görevleri Oluştur
              </v-card-title>
            </v-card>
          <v-card class="pa-3 mb-4 elevation-8">
            <v-row>
              <v-col cols="6" lg="6">
                  <v-text-field v-model="startDate" label="Başlangıç tarihi" type="date" />
              </v-col>
              <v-col cols="6" lg="6">
                  <v-text-field v-model="endDate" label="Bitiş tarihi" type="date" />
              </v-col>
              <v-col cols="6" lg="6">
                <v-select :items="templatesList" item-title="title" item-value="_id" v-model="selectedTemplate" label="Şablon seç" clearable />
              </v-col>
            
                <!-- <v-col cols="4" lg="12" class="d-flex align-center">
                  <v-btn text @click="applyFilter">Görevleri Ara (Aralıktaki görevleri göster)</v-btn>
                </v-col> -->
                <v-col cols="6" lg="6">
                  <v-select v-model="selectedUserIds" :items="usersList" item-title="name" item-value="_id" label="Kullanıcıları seç (opsiyonel)" multiple clearable small-chips />
                </v-col>
                <v-col cols="6">
                  <v-textarea v-model="rangeNote" label="Not (opsiyonel)" rows="2" />
                </v-col>
            <v-col cols="4" v-if="genError || genSuccess">
              <div v-if="genError" class="red--text">{{ genError }}</div>
              <div v-if="genSuccess" class="green--text">{{ genSuccess }}</div>
            </v-col>
              <v-col cols="6" lg="6" class="d-flex align-center justify-center">
                <v-btn color="primary" @click="generateWeekly" :loading="genLoading">Oluştur</v-btn>
              </v-col>
            </v-row>
          </v-card>
        </v-col>
        <!-- single-task card removed: creation is managed via the date-range area below -->
    </v-row>

    <v-row v-if="!isAdmin">
      <v-col cols="4">
        <div v-for="(dayTasks, day) in groupedTasks" :key="day" class="mb-4">
          <h4>Görevler</h4>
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
  </v-card>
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
const startDate = ref('')
const endDate = ref('')
const selectedUserIds = ref([])
const selectedTemplate = ref(null)
const rangeNote = ref('')
const genLoading = ref(false)
const genError = ref('')
const genSuccess = ref('')
// single-task creation removed; creation via date-range

const auth = useAuthStore()
const isAdmin = computed(() => auth.user?.role === 'admin')

async function load() {
  try {
    const url = '/tasks'
    const params = {}
    if (isAdmin.value && selectedUser.value) params.userId = selectedUser.value
    if (startDate.value) params.dateStart = startDate.value
    if (endDate.value) params.dateEnd = endDate.value
    const res = await api.get(url, { params })
    tasks.value = res.data
  } catch (err) {
    console.error(err)
  }
}

function applyFilter() {
  // simple wrapper to reload tasks with current date-range
  load()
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

// single-task creation removed; use date-range UI instead

async function generateWeekly() {
  genError.value = ''
  genSuccess.value = ''
  if (!startDate.value || !endDate.value) {
    genError.value = 'Lütfen başlangıç ve bitiş tarihlerini seçin.'
    return
  }
  genLoading.value = true
  try {
    const body = { startDate: startDate.value, endDate: endDate.value }
    if (selectedUserIds.value && selectedUserIds.value.length) body.userIds = selectedUserIds.value
    if (selectedTemplate.value) body.templateIds = [selectedTemplate.value]
    if (rangeNote.value) body.note = rangeNote.value
    const res = await api.post('/tasks/generate-weekly', body)
    const created = res.data.createdCount || 0
    const skipped = res.data.skippedCount || 0
    genSuccess.value = `Oluşturuldu: ${created} görev` + (skipped ? ` — Atlandı: ${skipped}` : '')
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
