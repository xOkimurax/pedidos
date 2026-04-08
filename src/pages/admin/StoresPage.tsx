import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { storesApi } from '../../lib/api'
import type { Store } from '../../types'
import { Plus, Edit2, Trash2, Store as StoreIcon, Phone, MapPin, X } from 'lucide-react'

interface StoreForm {
  name: string
  address: string
  phone: string
  logo: string
  openingHours: string
  deliveryZones: string
  isActive: boolean
}

const defaultForm: StoreForm = {
  name: '',
  address: '',
  phone: '',
  logo: '',
  openingHours: '',
  deliveryZones: '',
  isActive: true,
}

function formToStore(form: StoreForm): Partial<Store> {
  return {
    name: form.name,
    address: form.address,
    phone: form.phone,
    logo: form.logo || undefined,
    openingHours: form.openingHours,
    deliveryZones: form.deliveryZones.split('\n').map((s) => s.trim()).filter(Boolean),
    isActive: form.isActive,
  }
}

export function AdminStoresPage() {
  const queryClient = useQueryClient()
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Store | null>(null)
  const [form, setForm] = useState<StoreForm>(defaultForm)
  const [formError, setFormError] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-stores'],
    queryFn: () => storesApi.list({ limit: 100 }),
  })

  const createMutation = useMutation({
    mutationFn: (s: Partial<Store>) => storesApi.create(s),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-stores'] }); closeModal() },
    onError: (err: unknown) => setFormError(err instanceof Error ? err.message : 'Error al guardar'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Store> }) => storesApi.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-stores'] }); closeModal() },
    onError: (err: unknown) => setFormError(err instanceof Error ? err.message : 'Error al guardar'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => storesApi.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-stores'] }); setDeleteConfirm(null) },
  })

  const openCreate = () => {
    setEditing(null)
    setForm(defaultForm)
    setFormError('')
    setShowModal(true)
  }

  const openEdit = (store: Store) => {
    setEditing(store)
    setForm({
      name: store.name,
      address: store.address,
      phone: store.phone,
      logo: store.logo || '',
      openingHours: store.openingHours,
      deliveryZones: store.deliveryZones.join('\n'),
      isActive: store.isActive,
    })
    setFormError('')
    setShowModal(true)
  }

  const closeModal = () => { setShowModal(false); setEditing(null) }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    if (!form.name.trim()) { setFormError('El nombre es requerido'); return }
    if (!form.address.trim()) { setFormError('La dirección es requerida'); return }
    const storeData = formToStore(form)
    if (editing) {
      updateMutation.mutate({ id: editing.id, data: storeData })
    } else {
      createMutation.mutate(storeData)
    }
  }

  const isSaving = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Tiendas</h1>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl font-medium hover:bg-primary-dark transition"
        >
          <Plus className="w-4 h-4" />
          Nueva tienda
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse h-40" />
          ))}
        </div>
      ) : data?.data.length === 0 ? (
        <div className="text-center py-16">
          <StoreIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700">No hay tiendas</h2>
          <p className="text-gray-500 mt-2">Crea tu primera tienda.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {data?.data.map((store) => (
            <div key={store.id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {store.logo
                    ? <img src={store.logo} alt={store.name} className="w-full h-full object-cover" />
                    : <StoreIcon className="w-6 h-6 text-gray-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900 truncate">{store.name}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${store.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {store.isActive ? 'Activa' : 'Inactiva'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3" />{store.address}
                  </p>
                  <p className="text-sm text-gray-500 flex items-center gap-1">
                    <Phone className="w-3 h-3" />{store.phone}
                  </p>
                </div>
              </div>
              <p className="text-xs text-gray-400 mb-3">Horario: {store.openingHours}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => openEdit(store)}
                  className="flex items-center gap-1 text-sm text-gray-600 hover:text-primary px-3 py-1.5 rounded-lg border border-gray-200 hover:border-primary"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Editar
                </button>
                <button
                  onClick={() => setDeleteConfirm(store.id)}
                  className="flex items-center gap-1 text-sm text-red-500 hover:text-red-600 px-3 py-1.5 rounded-lg border border-gray-200 hover:border-red-200"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">{editing ? 'Editar tienda' : 'Nueva tienda'}</h2>
              <button onClick={closeModal}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3 border border-red-200">{formError}</div>
              )}
              {[
                { label: 'Nombre', key: 'name', placeholder: 'Nombre de la tienda' },
                { label: 'Dirección', key: 'address', placeholder: 'Dirección completa' },
                { label: 'Teléfono', key: 'phone', placeholder: '+54 9 11 0000-0000' },
                { label: 'Logo (URL)', key: 'logo', placeholder: 'https://...' },
                { label: 'Horario de atención', key: 'openingHours', placeholder: 'Lun-Vie 9:00-18:00' },
              ].map(({ label, key, placeholder }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <input
                    type="text"
                    value={form[key as keyof StoreForm] as string}
                    onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Zonas de entrega (una por línea)</label>
                <textarea
                  value={form.deliveryZones}
                  onChange={(e) => setForm((f) => ({ ...f, deliveryZones: e.target.value }))}
                  placeholder="Barrio Norte&#10;Palermo&#10;Belgrano"
                  rows={3}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
                />
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                  className="w-4 h-4 accent-primary"
                />
                <span className="text-sm font-medium text-gray-700">Tienda activa</span>
              </label>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeModal} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50">
                  Cancelar
                </button>
                <button type="submit" disabled={isSaving} className="flex-1 bg-primary text-white py-2.5 rounded-xl font-medium hover:bg-primary-dark disabled:opacity-60">
                  {isSaving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear tienda'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <h3 className="font-semibold text-gray-900 mb-2">¿Eliminar tienda?</h3>
            <p className="text-gray-500 text-sm mb-6">Esta acción no se puede deshacer.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50">
                Cancelar
              </button>
              <button
                onClick={() => deleteMutation.mutate(deleteConfirm)}
                disabled={deleteMutation.isPending}
                className="flex-1 bg-red-500 text-white py-2.5 rounded-xl font-medium hover:bg-red-600 disabled:opacity-60"
              >
                {deleteMutation.isPending ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
