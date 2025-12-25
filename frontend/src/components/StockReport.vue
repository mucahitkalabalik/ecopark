<template>
  <div>
    <v-row class="mb-4 align-center">
      <v-col cols="12">
        <v-sheet class="d-flex align-center pa-3">
          <v-icon class="me-3" size="36" color="secondary">mdi-warehouse</v-icon>
          <div><h2 class="mb-0">Stok Bildir</h2></div>
        </v-sheet>
      </v-col>
    </v-row>

    <v-card class="pa-4">
      <v-form>
        <v-select v-model="type" :items="types" label="Eksik Tipi" required />

        <v-autocomplete
          v-model="brandId"
          :items="brands"
          item-title="name"
          item-value="_id"
          label="Marka (opsiyonel)"
          clearable
        />

        <v-text-field v-model="productName" label="Ürün adı / ID (opsiyonel)" />
        <v-text-field v-model="color" label="Renk (opsiyonel)" />
        <v-text-field v-model="size" label="Beden (opsiyonel)" />
        <v-textarea v-model="note" label="Not (opsiyonel)" rows="2" />

        <v-row class="mt-3">
          <v-col>
            <v-btn color="primary" @click="submit" :loading="loading">Gönder</v-btn>
          </v-col>
        </v-row>

        <v-alert v-if="error" type="error" dense class="mt-2">{{ error }}</v-alert>
        <v-alert v-if="success" type="success" dense class="mt-2">{{ success }}</v-alert>
      </v-form>
    </v-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../services/api'

const brands = ref([])
const brandId = ref(null)

async function loadBrands() {
  try {
    const res = await api.get('/brands')
    brands.value = res.data
  } catch (err) {
    console.error('brands load', err)
  }
}

const types = ['color','size','product']
const type = ref('product')
const productName = ref('')
const color = ref('')
const size = ref('')
const quantity = ref(1)
const note = ref('')
const loading = ref(false)
const error = ref('')
const success = ref('')

async function submit() {
  error.value = ''
  success.value = ''
  if (!type.value) { error.value = 'Tip seçin.'; return }
  loading.value = true
  try {
    const body = { type: type.value, brandId: brandId.value, productName: productName.value, color: color.value, size: size.value, quantity: Number(quantity.value), note: note.value }
    await api.post('/stock-issues', body)
    success.value = 'Bildirim gönderildi.'
    productName.value = ''
    color.value = ''
    size.value = ''
    quantity.value = 1
    note.value = ''
  } catch (err) {
    error.value = err.response?.data?.message || err.message
  } finally {
    loading.value = false
  }
}

onMounted(() => loadBrands())
</script>

<style scoped></style>
