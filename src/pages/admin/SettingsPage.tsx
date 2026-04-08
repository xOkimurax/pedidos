import { useState } from 'react'
import { Save, Store, Bell, Clock } from 'lucide-react'

interface StoreSettings {
  businessName: string
  email: string
  phone: string
  address: string
  currency: string
  timezone: string
}

interface NotificationSettings {
  emailOnNewOrder: boolean
  emailOnCancellation: boolean
  soundEnabled: boolean
}

interface BusinessHours {
  day: string
  open: string
  close: string
  isClosed: boolean
}

const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

const defaultHours: BusinessHours[] = days.map((day, i) => ({
  day,
  open: '09:00',
  close: '18:00',
  isClosed: i >= 6,
}))

export function AdminSettingsPage() {
  const [storeSettings, setStoreSettings] = useState<StoreSettings>({
    businessName: '',
    email: '',
    phone: '',
    address: '',
    currency: 'ARS',
    timezone: 'America/Argentina/Buenos_Aires',
  })
  const [notifications, setNotifications] = useState<NotificationSettings>({
    emailOnNewOrder: true,
    emailOnCancellation: true,
    soundEnabled: false,
  })
  const [hours, setHours] = useState<BusinessHours[]>(defaultHours)
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    // Persist to local storage for now (no dedicated settings API endpoint)
    localStorage.setItem('pedidos_settings', JSON.stringify({ storeSettings, notifications, hours }))
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const updateHour = (idx: number, field: keyof BusinessHours, value: string | boolean) => {
    setHours((prev) => prev.map((h, i) => i === idx ? { ...h, [field]: value } : h))
  }

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Configuración</h1>
        <button
          onClick={handleSave}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition ${
            saved ? 'bg-green-500 text-white' : 'bg-primary text-white hover:bg-primary-dark'
          }`}
        >
          <Save className="w-4 h-4" />
          {saved ? 'Guardado' : 'Guardar cambios'}
        </button>
      </div>

      {/* Store settings */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 flex items-center gap-2 mb-5">
          <Store className="w-5 h-5 text-primary" /> Información del negocio
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { label: 'Nombre del negocio', key: 'businessName', placeholder: 'Mi Negocio' },
            { label: 'Email de contacto', key: 'email', placeholder: 'contacto@negocio.com' },
            { label: 'Teléfono', key: 'phone', placeholder: '+54 9 11 0000-0000' },
            { label: 'Dirección', key: 'address', placeholder: 'Av. Corrientes 1234, CABA' },
          ].map(({ label, key, placeholder }) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
              <input
                type="text"
                value={storeSettings[key as keyof StoreSettings]}
                onChange={(e) => setStoreSettings((s) => ({ ...s, [key]: e.target.value }))}
                placeholder={placeholder}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Moneda</label>
            <select
              value={storeSettings.currency}
              onChange={(e) => setStoreSettings((s) => ({ ...s, currency: e.target.value }))}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="ARS">ARS — Peso Argentino</option>
              <option value="USD">USD — Dólar</option>
              <option value="CLP">CLP — Peso Chileno</option>
              <option value="MXN">MXN — Peso Mexicano</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Zona horaria</label>
            <select
              value={storeSettings.timezone}
              onChange={(e) => setStoreSettings((s) => ({ ...s, timezone: e.target.value }))}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="America/Argentina/Buenos_Aires">Buenos Aires (GMT-3)</option>
              <option value="America/Santiago">Santiago (GMT-4)</option>
              <option value="America/Mexico_City">Ciudad de México (GMT-6)</option>
              <option value="America/Bogota">Bogotá (GMT-5)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 flex items-center gap-2 mb-5">
          <Bell className="w-5 h-5 text-primary" /> Notificaciones
        </h2>
        <div className="space-y-4">
          {[
            { key: 'emailOnNewOrder', label: 'Notificar por email en nuevo pedido' },
            { key: 'emailOnCancellation', label: 'Notificar por email cuando se cancela un pedido' },
            { key: 'soundEnabled', label: 'Sonido al recibir un pedido' },
          ].map(({ key, label }) => (
            <label key={key} className="flex items-center justify-between cursor-pointer py-1">
              <span className="text-gray-700">{label}</span>
              <div
                onClick={() => setNotifications((n) => ({ ...n, [key]: !n[key as keyof NotificationSettings] }))}
                className={`relative w-11 h-6 rounded-full transition ${notifications[key as keyof NotificationSettings] ? 'bg-primary' : 'bg-gray-200'}`}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${notifications[key as keyof NotificationSettings] ? 'left-6' : 'left-1'}`} />
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Business hours */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 flex items-center gap-2 mb-5">
          <Clock className="w-5 h-5 text-primary" /> Horarios de atención
        </h2>
        <div className="space-y-3">
          {hours.map((h, idx) => (
            <div key={h.day} className="flex items-center gap-4">
              <div className="w-24 flex-shrink-0">
                <span className="text-sm font-medium text-gray-700">{h.day}</span>
              </div>
              <label className="flex items-center gap-2 w-20 flex-shrink-0">
                <input
                  type="checkbox"
                  checked={!h.isClosed}
                  onChange={(e) => updateHour(idx, 'isClosed', !e.target.checked)}
                  className="w-4 h-4 accent-primary"
                />
                <span className="text-sm text-gray-500">{h.isClosed ? 'Cerrado' : 'Abierto'}</span>
              </label>
              {!h.isClosed && (
                <>
                  <input
                    type="time"
                    value={h.open}
                    onChange={(e) => updateHour(idx, 'open', e.target.value)}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <span className="text-gray-400 text-sm">—</span>
                  <input
                    type="time"
                    value={h.close}
                    onChange={(e) => updateHour(idx, 'close', e.target.value)}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
