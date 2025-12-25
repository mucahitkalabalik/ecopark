import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'  // <<< önemli
import { aliases, mdi } from 'vuetify/iconsets/mdi'

import 'vuetify/styles'

const vuetify = createVuetify({
  components,
  directives,
   icons: {
    defaultSet: 'mdi',
    aliases,
    sets: { mdi },
  },
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: {
          background: '#FFFFFF',
          surface: '#FFFFFF',
          primary: '#1867C0',
          secondary: '#DE802B',
          'on-primary': '#FFFFFF',
        },
      },
      dark: {
        colors: {
          background: '#000000',
          surface: '#121212',
          primary: '#90CAF9',
          secondary: '#DE802B',
          'on-primary': '#000000',
        },
      },
    },
  },
})

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.use(vuetify)
app.mount('#app')