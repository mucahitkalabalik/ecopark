<template>
  <div>
    <v-row class="mb-4 align-center">
      <v-col cols="12">
        <v-sheet class="d-flex align-center pa-3">
          <v-icon class="me-3" size="36" color="secondary">mdi-chart-bar</v-icon>
          <div><h2 class="mb-0">Raporlar</h2></div>
        </v-sheet>
      </v-col>
    </v-row>

    <v-card class="pa-4">
      <v-select v-model="selectedUser" :items="users" item-title="name" item-value="_id" label="Kullanıcı seç" clearable />
      <div v-if="selectedUserObj" class="mt-2">
        <strong>Seçili Kullanıcı:</strong> {{ selectedUserObj.name }} ({{ selectedUserObj.email }})
      </div>

      <v-row class="my-4" align="center">
        <v-col cols="12" sm="6">
          <v-btn color="primary" @click="loadReports">Yenile</v-btn>
        </v-col>
        <v-col cols="12" sm="6" class="text-sm-right">
          <v-btn-toggle v-model="viewMode" mandatory>
            <v-btn value="date">Tarih Bazlı</v-btn>
            <v-btn value="user">Kullanıcı → Tarih</v-btn>
          </v-btn-toggle>
        </v-col>
      </v-row>

      <div v-if="viewMode === 'date'">
        <v-table>
          <thead>
            <tr>
              <th v-if="!selectedUser">Kullanıcı</th>
              <th>Toplam Görev</th>
              <th>Tamamlanan</th>
              <th>Eksik</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in reportsRows" :key="r.date + (r.user?._id || '')" :class="r.total === r.done ? 'bg-light-green-lighten-3' : 'bg-red-lighten-2'">
              <td v-if="!selectedUser">{{ r.user?.name || '—' }}</td>
              <td>{{ r.total }}</td>
              <td>{{ r.done }}</td>
              <td>{{ r.pending }}</td>
              <td>
                <v-btn small text color="primary" @click="openDetails(r.date, r.user?._id)">Detay</v-btn>
              </td>
            </tr>
          </tbody>
        </v-table>
      </div>

      <div v-else>
        <div v-for="u in reportsByUser" :key="u.user._id" class="mb-4">
          <h4>{{ u.user.name }} ({{ u.user.email }})</h4>
          <v-table>
            <thead>
              <tr>
                <th>Tarih</th>
                <th>Toplam</th>
                <th>Tamamlanan</th>
                <th>Eksik</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="d in u.dates" :key="d.date">
                <td>{{ d.date }}</td>
                <td>{{ d.total }}</td>
                <td>{{ d.done }}</td>
                <td>{{ d.pending }}</td>
                <td><v-btn small text color="primary" @click="openDetails(d.date, u.user._id)">Detay</v-btn></td>
              </tr>
            </tbody>
          </v-table>
        </div>
      </div>

      <v-dialog v-model="detailDialog" max-width="700">
        <v-card>
          <v-card-title>Detay - {{ detailDate }} <span v-if="detailUser"> — {{ detailUser.name }}</span></v-card-title>
          <v-card-text>
            <div v-if="detailUser">
              <h4>Kullanıcı: {{ detailUser.name }} ({{ detailUser.email }})</h4>
            </div>
            <v-list>
              <v-list-item v-for="t in detailTasks" :key="t._id">
                <v-list-item-content>
                  <v-list-item-title>
                    {{ t.templateId?.title }}
                    <span class="grey--text text--darken-1"> — {{ t.status }}</span>
                  </v-list-item-title>
                  <v-list-item-subtitle>
                    Not: {{ t.note || '—' }}
                  </v-list-item-subtitle>
                </v-list-item-content>
              </v-list-item>
            </v-list>
          </v-card-text>
          <v-card-actions>
            <v-spacer />
            <v-btn text @click="detailDialog = false">Kapat</v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
    </v-card>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import api from '../services/api'

const users = ref([])
const selectedUser = ref(null)
const viewMode = ref('date')

// server-provided aggregates
const reportsRows = ref([]) // flat rows: { date, user, total, done, pending }
const reportsByUser = ref([]) // grouped by user: { user, dates: [...] }

const detailDialog = ref(false)
const detailTasks = ref([])
const detailDate = ref('')
const detailUser = ref(null)

async function openDetails(dateKey, userId = null) {
  detailDate.value = dateKey
  const params = { date: dateKey }
  if (userId) params.userId = userId
  else if (selectedUser.value) params.userId = selectedUser.value

  try {
    const res = await api.get('/tasks', { params })
    detailTasks.value = res.data
  } catch (err) {
    detailTasks.value = []
  }

  const uid = userId || selectedUser.value || null
  if (uid) {
    detailUser.value = users.value.find(u => u._id === uid) || null
  } else {
    detailUser.value = null
  }
  detailDialog.value = true
}

const selectedUserObj = computed(() => users.value.find(u => u._id === selectedUser.value) || null)

async function loadUsers() {
  const res = await api.get('/users')
  users.value = res.data
}

async function loadReports() {
  try {
    const params = {}
    if (selectedUser.value) params.userId = selectedUser.value
    const res = await api.get('/reports', { params })
    reportsRows.value = res.data.rows || []
    reportsByUser.value = res.data.byUser || []
  } catch (err) {
    reportsRows.value = []
    reportsByUser.value = []
  }
}

watch(selectedUser, async () => {
  await loadReports()
})

onMounted(async () => {
  await loadUsers()
  await loadReports()
})
</script>

<style scoped></style>