import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { categoriesApi, storesApi } from '../../lib/api'
import type { ProductCategory } from '../../types'
import { Plus, Edit2, Trash2, Tags, X, GripVertical } from 'lucide-react'

interface CatForm {
  name: string
  description: string
  image: string
  storeId: string
}

const defaultForm: CatForm = { name: '', description: '', image: '', storeId: '' }

export function AdminCategoriesPage() {
  const queryClient = useQueryClient()
  const [storeFilter, setStoreFilter] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<ProductCategory | null>(null)
  const [form, setForm] = useState<CatForm>(defaultForm)
  const [formError, setFormError] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [draggedIdx, setDraggedIdx] = useState<number | null>(null)

  const { data: stores } = useQuery({
    queryKey: ['admin-stores-list'],
    queryFn: () => storesApi.list({ limit: 100 }),
  })

  const { data, isLoading } = useQuery({
    queryKey: ['admin-categories-page', storeFilter],
    queryFn: () => categoriesApi.list({ storeId: storeFilter || undefined }),
  })

  const createMutation = useMutation({
    mutationFn: (c: Partial<ProductCategory>) => categoriesApi.create(c),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-categories-page'] }); closeModal() },
    onError: (err: unknown) => setFormError(err instanceof Error ? err.message : 'Error al guardar'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ProductCategory> }) => categoriesApi.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-categories-page'] }); closeModal() },
    onError: (err: unknown) => setFormError(err instanceof Error ? err.message : 'Error al guardar'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => categoriesApi.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-categories-page'] }); setDeleteConfirm(null) },
  })

  const openCreate = () => {
    setEditing(null)
    setForm({ ...defaultForm, storeId: storeFilter })
    setFormError('')
    setShowModal(true)
  }

  const openEdit = (c: ProductCategory) => {
    setEditing(c)
    setForm({ name: c.name, description: c.description, image: c.image || '', storeId: c.storeId })
    setFormError('')
    setShowModal(true)
  }

  const closeModal = () => { setShowModal(false); setEditing(null) }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    if (!form.name.trim()) { setFormError('El nombre es requerido'); return }
    if (!form.storeId) { setFormError('Selecciona una tienda'); return }
    const catData: Partial<ProductCategory> = {
      name: form.name,
      description: form.description,
      image: form.image || undefined,
      storeId: form.storeId,
      sortOrder: editing?.sortOrder ?? (data?.data.length ?? 0),
    }
    if (editing) {
      updateMutation.mutate({ id: editing.id, data: catData })
    } else {
      createMutation.mutate(catData)
    }
  }

  // Drag-to-reorder
  const categories = [...(data?.data || [])].sort((a, b) => a.sortOrder - b.sortOrder)

  const handleDragStart = (idx: number) => setDraggedIdx(idx)
  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault()
    if (draggedIdx === null || draggedIdx === idx) return
    const reordered = [...categories]
    const [moved] = reordered.splice(draggedIdx, 1)
    reordered.splice(idx, 0, moved)
    // Persist new order
    reordered.forEach((cat, newIdx) => {
      if (cat.sortOrder !== newIdx) {
        updateMutation.mutate({ id: cat.id, data: { sortOrder: newIdx } })
      }
    })
    setDraggedIdx(idx)
  }

  const isSaving = createMutation.isPending || updateMutation.isPending

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Categorías</h1>
        <button onClick={openCreate} className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl font-medium hover:bg-primary-dark transition">
          <Plus className="w-4 h-4" /> Nueva categoría
        </button>
      </div>

      <div>
        <select value={storeFilter} onChange={(e) => setStoreFilter(e.target.value)}
          className="px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm">
          <option value="">Todas las tiendas</option>
          {stores?.data.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-16">
          <Tags className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700">No hay categorías</h2>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="divide-y divide-gray-100">
            {categories.map((cat, idx) => (
              <div
                key={cat.id}
                draggable
                onDragStart={() => handleDragStart(idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                className={`flex items-center gap-4 px-5 py-4 hover:bg-gray-50 cursor-grab active:cursor-grabbing ${draggedIdx === idx ? 'opacity-50' : ''}`}
              >
                <GripVertical className="w-4 h-4 text-gray-400 flex-shrink-0" />
                {cat.image ? (
                  <img src={cat.image} alt={cat.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <Tags className="w-5 h-5 text-gray-400" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900">{cat.name}</p>
                  {cat.description && <p className="text-sm text-gray-500 truncate">{cat.description}</p>}
                </div>
                <span className="text-xs text-gray-400">Orden: {cat.sortOrder}</span>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(cat)} className="p-1.5 text-gray-400 hover:text-primary rounded-lg hover:bg-gray-100"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => setDeleteConfirm(cat.id)} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-gray-100"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">{editing ? 'Editar categoría' : 'Nueva categoría'}</h2>
              <button onClick={closeModal}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3 border border-red-200">{formError}</div>}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tienda</label>
                <select value={form.storeId} onChange={(e) => setForm((f) => ({ ...f, storeId: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="">Seleccionar tienda</option>
                  {stores?.data.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>

              {[
                { label: 'Nombre', key: 'name', placeholder: 'Nombre de la categoría' },
                { label: 'Descripción', key: 'description', placeholder: 'Descripción (opcional)' },
                { label: 'Imagen (URL)', key: 'image', placeholder: 'https://...' },
              ].map(({ label, key, placeholder }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <input type="text" value={form[key as keyof CatForm]}
                    onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                </div>
              ))}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeModal} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50">Cancelar</button>
                <button type="submit" disabled={isSaving} className="flex-1 bg-primary text-white py-2.5 rounded-xl font-medium hover:bg-primary-dark disabled:opacity-60">
                  {isSaving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear categoría'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <h3 className="font-semibold text-gray-900 mb-2">¿Eliminar categoría?</h3>
            <p className="text-gray-500 text-sm mb-6">Esta acción no se puede deshacer.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50">Cancelar</button>
              <button onClick={() => deleteMutation.mutate(deleteConfirm)} disabled={deleteMutation.isPending}
                className="flex-1 bg-red-500 text-white py-2.5 rounded-xl font-medium hover:bg-red-600 disabled:opacity-60">
                {deleteMutation.isPending ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
