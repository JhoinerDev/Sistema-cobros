import React from 'react'
import ReactDOM from 'react-dom/client'
import AppRouter from './routes/AppRouter'
import './index.css'
import { registerSW } from 'virtual:pwa-register'

// Intervalo para buscar versiones nuevas mientras la app sigue abierta (30 min)
const INTERVALO_ACTUALIZACION = 30 * 60 * 1000

registerSW({
  immediate: true,

  onRegisteredSW(_swUrl, registration) {
    if (!registration) return

    // 1. Buscar actualización cada cierto tiempo
    setInterval(() => registration.update(), INTERVALO_ACTUALIZACION)

    // 2. Buscar actualización cada vez que el usuario vuelve a la app
    //    (clave en móviles, donde la PWA queda días en segundo plano)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') registration.update()
    })
  },

  onRegisterError(error) {
    console.error('Error al registrar el Service Worker:', error)
  },

  onOfflineReady() {
    console.log('La aplicación está lista para trabajar sin conexión')
  },
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppRouter />
  </React.StrictMode>,
)