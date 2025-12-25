<template>
  <div>
    <v-row class="mb-4 align-center">
      <v-col cols="12">
        <v-sheet class="d-flex align-center pa-3">
          <v-icon class="me-3" size="36" color="secondary">mdi-clipboard-list</v-icon>
          <div><h2 class="mb-0">Stok Eksikleri</h2></div>
        </v-sheet>
      </v-col>
    </v-row>

    <v-card class="pa-4">
      <v-btn color="primary" @click="load">Yenile</v-btn>
      <v-table class="mt-3">
        <thead>
          <tr>
            <th>Kullanıcı</th>
            <th>Tarih</th>
            <th>Tip</th>
            <th>Ürün</th>
            <th>Renk</th>
            <th>Marka</th>
            <th>Beden</th>
            <th>Not</th>
            <th>Durum</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="i in issues" :key="i._id" :class="rowClass(i)">
            <td class="font-weight-bold">{{ i.userId?.name || '—' }}</td>
            <td>{{ new Date(i.createdAt).toLocaleString() }}</td>
            <td>{{ i.type }}</td>
            <td>{{ i.productName || i.productId || '—' }}</td>
            <td>{{ i.color || '—' }}</td>
            <td>{{ i.brandId?.name || '—' }}</td>
            <td>{{ i.size || '—' }}</td>
            <td>{{ i.note || '—' }}</td>
            <td>{{ i.status }}</td>
            <td>
              <v-btn small text color="primary" @click="open(i)">Detay</v-btn>
            </td>
          </tr>
        </tbody>
      </v-table>
    </v-card>

    <v-dialog v-model="dialog" max-width="600">
      <v-card>
        <v-card-title>Bildirim Detay</v-card-title>
        <v-card-text>
          <div v-if="current">
            <p><strong>Kullanıcı:</strong> {{ current.userId?.name }}</p>
            <p><strong>Ürün:</strong> {{ current.productName }}</p>
            <p><strong>Marka:</strong> {{ current.brandId?.name || '—' }}</p>
            <p><strong>Renk:</strong> {{ current.color }}</p>
            <p><strong>Beden:</strong> {{ current.size }}</p>
            <div v-if="current.imageUrl" class="mb-3">
              <v-img :src="current.imageUrl" max-width="240" contain />
            </div>
            <v-textarea v-model="editNote" label="Not" rows="3" />
            <div v-if="role === 'yonetici' || role === 'admin'">
              <v-select v-model="editStatus" :items="['new', 'acknowledged', 'resolved']" label="Durum" />
              <v-file-input v-model="editImage" label="Onay resmi ekle (opsiyonel)" accept="image/*" show-size />
            </div>
            <div v-else>
              <p><strong>Durum:</strong> {{ current.status }}</p>
            </div>
          </div>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn v-if="role === 'yonetici' || role === 'admin'" variant="elevated" color="success" @click="save">Kaydet</v-btn>
          <v-btn variant="elevated" @click="dialog = false">Kapat</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from '../stores/auth'
import api from "../services/api";

const auth = useAuthStore()
const role = computed(() => auth.user?.role)

const issues = ref([])
const dialog = ref(false)
const current = ref(null)
const editNote = ref("")
const editStatus = ref("")
const editImage = ref(null)

function rowClass(i) {
  if (i.status === 'new') return 'bg-red-lighten-3'
  if (i.status === 'acknowledged') return 'bg-yellow-lighten-3'
  if (i.status === 'resolved') return 'bg-green-lighten-3'
  return 'bg-grey-lighten-2'
}

async function load() {
  const res = await api.get('/stock-issues/for-me')
  issues.value = res.data
}

function open(i) {
  current.value = i
  editNote.value = i.note || ''
  editStatus.value = i.status
  dialog.value = true
}

async function save() {
  if (!current.value) return
  try {
    // if there is an image selected, send multipart/form-data
    if (editImage.value) {
      const fd = new FormData()
      fd.append('note', editNote.value || '')
      fd.append('status', editStatus.value || '')
      // editImage may be a File or an array
      const file = Array.isArray(editImage.value) ? editImage.value[0] : editImage.value
      fd.append('image', file)
      await api.put(`/stock-issues/${current.value._id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
    } else {
      await api.put(`/stock-issues/${current.value._id}`, { note: editNote.value, status: editStatus.value })
    }
  } catch (err) {
    console.error(err)
  }
  editImage.value = null
  dialog.value = false
  await load()
}

onMounted(() => load())
</script>

<style scoped></style>
