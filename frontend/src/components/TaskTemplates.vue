<template>
  <div>
    <v-row class="mb-4 align-center">
      <v-col cols="12">
        <v-sheet class="d-flex align-center pa-3">
          <v-icon class="me-3" size="36" color="secondary">mdi-file-tree</v-icon>
          <div><h2 class="mb-0">Şablonlar</h2></div>
        </v-sheet>
      </v-col>
    </v-row>

    <v-card class="pa-4">
      <v-form @submit.prevent="create">
        <v-text-field v-model="title" label="Başlık" required />
        <v-textarea v-model="description" label="Açıklama" />
        <v-select
          v-model="departments"
          :items="departmentOptions"
          label="Departmanlar"
          multiple
          chips
          clearable
        />
        <v-checkbox v-model="isWeekly" label="Haftalık" />
        <v-btn type="submit" color="primary">Ekle</v-btn>
      </v-form>

      <v-divider class="my-4" />

      <v-list>
        <v-list-item v-for="t in templates" :key="t._id">
          <v-list-item-content>
            <v-list-item-title>{{ t.title }}</v-list-item-title>
            <v-list-item-subtitle>
              {{ t.description }}
              <div v-if="t.departments && t.departments.length" class="mt-1">
                <small>Departmanlar: {{ t.departments.join(', ') }}</small>
              </div>
            </v-list-item-subtitle>
          </v-list-item-content>
        </v-list-item>
      </v-list>
    </v-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../services/api'

const templates = ref([])
const title = ref('')
const description = ref('')
const departments = ref([])
const isWeekly = ref(true)
const departmentOptions = ['kasa', 'reyon', 'depo']

async function load() {
  const res = await api.get('/task-templates')
  templates.value = res.data
}

async function create() {
  const body = { title: title.value, description: description.value, departments: departments.value || [], isWeekly: isWeekly.value }
  await api.post('/task-templates', body)
  title.value = ''
  description.value = ''
  departments.value = ''
  await load()
}

onMounted(load)
</script>

<style scoped></style>
