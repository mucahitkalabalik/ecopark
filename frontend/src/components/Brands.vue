<template>
  <div>
    <v-row class="mb-4 align-center">
      <v-col cols="12">
        <v-sheet class="d-flex align-center pa-3">
          <v-icon class="me-3" size="36" color="secondary">mdi-tag</v-icon>
          <div><h2 class="mb-0">Markalar</h2></div>
        </v-sheet>
      </v-col>
    </v-row>

    <v-card class="pa-4">
      <v-row>
        <v-col cols="12" lg="6">
          <v-text-field v-model="name" label="Marka adı" />
        </v-col>
        <v-col cols="12" lg="6" class="d-flex align-center">
          <v-btn text @click="loadBrands">Yenile</v-btn>
        </v-col>
        <v-col cols="12" lg="6" class="d-flex align-center">
          <v-btn color="primary" @click="createBrand" :loading="loading">Ekle</v-btn>
        </v-col>
        <v-col cols="12">
          <div v-if="error" class="red--text">{{ error }}</div>
          <div v-if="success" class="green--text">{{ success }}</div>
        </v-col>
      </v-row>

      <v-divider class="my-4" />
      <v-row class="mb-3">
        <v-col cols="12" lg="6">
          <v-text-field v-model="query" label="Ara" clearable />
        </v-col>
      </v-row>

      <v-data-table
        :items="filtered"
        :headers="headers"
        item-key="_id"
        :items-per-page="10"
        class="elevation-1"
      >
        <template #item="{ item }">
          <tr>
            <td>{{ item.name }}</td>
            <td class="text-end">
              <v-btn small text color="primary" class="mr-2" @click="openEdit(item)">Düzenle</v-btn>
              <v-btn small text color="error" @click="remove(item)">Sil</v-btn>
            </td>
          </tr>
        </template>

        <template v-slot:no-data>
          Kayıt bulunamadı.
        </template>
      </v-data-table>
    </v-card>

    <v-dialog v-model="editDialog" max-width="400">
      <v-card>
        <v-card-title>Marka Düzenle</v-card-title>
        <v-card-text>
          <v-text-field v-model="editName" label="Marka adı" />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn color="primary" @click="saveEdit">Kaydet</v-btn>
          <v-btn text @click="editDialog = false">İptal</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import api from "../services/api";

const name = ref("");
const brands = ref([]);
const loading = ref(false);
const error = ref("");
const success = ref("");
const editDialog = ref(false);
const editName = ref("");
const editId = ref(null);
const query = ref('')

const headers = [
  { title: 'Marka', value: 'name' },
  { title: 'İşlemler', value: 'actions', sortable: false, align: 'end', class: 'text-end' },
]

const filtered = computed(() => {
  if (!query.value) return brands.value
  const q = query.value.toLocaleLowerCase('tr')
  return brands.value.filter(b => (b.name || '').toLocaleLowerCase('tr').includes(q))
})

onMounted(() => loadBrands());

async function loadBrands() {
  try {
    const res = await api.get("/brands");
    brands.value = res.data;
  } catch (err) {
    console.error(err);
  }
}
async function createBrand() {
  error.value = "";
  success.value = "";
  if (!name.value) {
    error.value = "İsim girin";
    return;
  }
  loading.value = true;
  try {
    await api.post("/brands", { name: name.value });
    success.value = "Marka oluşturuldu";
    name.value = "";
    await loadBrands();
  } catch (err) {
    error.value = err.response?.data?.message || err.message;
  } finally {
    loading.value = false;
  }
}

function openEdit(b) {
  editId.value = b._id;
  editName.value = b.name;
  editDialog.value = true;
}

async function saveEdit() {
  if (!editName.value || !editId.value) return;
  try {
    await api.put(`/brands/${editId.value}`, { name: editName.value });
    editDialog.value = false;
    editId.value = null;
    editName.value = "";
    await loadBrands();
  } catch (err) {
    error.value = err.response?.data?.message || err.message;
  }
}

async function remove(b) {
  if (!confirm("Markayı silmek istiyor musunuz?")) return;
  try {
    await api.delete(`/brands/${b._id}`);
    await loadBrands();
  } catch (err) {
    error.value = err.response?.data?.message || err.message;
  }
}

// already loaded in previous onMounted call
</script>

<style scoped></style>
