import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { productsApi, storesApi, categoriesApi } from '../../lib/api'
import type { Product } from '../../types'
import { Plus, Edit2, Trash2, Package, X, Search } from 'lucide-react'

interface ProductForm {
  name: string
  description: string
  price: string
  category: string
  image: string
  storeId: string
  isAvailable: boolean
  hasCustomization: boolean
  customizationOptionsJson: string
}

const defaultForm: ProductForm = {
  name: '',
  description: '',
  price: '',
  category: '',
  image: '',
  storeId: '',
  isAvailable: true,
  hasCustomization: false,
  customizationOptionsJson: '[]',
}

export function AdminProductsPage() {
  const queryClient = useQueryClient()
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState<ProductForm>(defaultForm)
  const [formError, setFormError] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [storeFilter, setStoreFilter] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const { data: stores } = useQuery({
    queryKey: ['admin-stores-list'],
    queryFn: () => storesApi.list({ limit: 100 }),
  })

  const { data: categories } = useQuery({
    queryKey: ['admin-categories', storeFilter],
    queryFn: () => categoriesApi.list({ storeId: storeFilter || undefined }),
    enabled: !!storeFilter,
  })

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products', storeFilter, page],
    queryFn: () => productsApi.list({ storeId: storeFilter || undefined, page, limit: 20 }),
  })

  const createMutation = useMutation({
    mutationFn: (p: Partial<Product>) => productsApi.create(p),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-products'] }); closeModal() },
    onError: (err: unknown) => setFormError(err instanceof Error ? err.message : 'Error al guardar'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Product> }) => productsApi.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-products'] }); closeModal() },
    onError: (err: unknown) => setFormError(err instanceof Error ? err.message : 'Error al guardar'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => productsApi.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['admin-products'] }); setDeleteConfirm(null) },
  })

  const openCreate = () => {
    setEditing(null)
    setForm({ ...defaultForm, storeId: storeFilter })
    setFormError('')
    setShowModal(true)
  }

  const openEdit = (p: Product) => {
    setEditing(p)
    setForm({
      name: p.name,
      description: p.description,
      price: String(p.price),
      category: p.category,
      image: p.image || '',
      storeId: p.storeId,
      isAvailable: p.isAvailable,
      hasCustomization: p.hasCustomization,
      customizationOptionsJson: JSON.stringify(p.customizationOptions || [], null, 2),
    })
    setFormError('')
    setShowModal(true)
  }

  const closeModal = () => { setShowModal(false); setEditing(null) }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    if (!form.name.trim()) { setFormError('El nombre es requerido'); return }
    if (!form.storeId) { setFormError('Selecciona una tienda'); return }
    if (!form.price || isNaN(Number(form.price))) { setFormError('El precio debe ser un número válido'); return }
    let customizationOptions = undefined
    if (form.hasCustomization) {
      try {
        customizationOptions = JSON.parse(form.customizationOptionsJson)
      } catch {
        setFormError('JSON de personalización inválido'); return
      }
    }
    const productData: Partial<Product> = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      category: form.category,
      image: form.image || undefined,
      storeId: form.storeId,
      isAvailable: form.isAvailable,
      hasCustomization: form.hasCustomization,
      customizationOptions,
    }
    if (editing) {
      updateMutation.mutate({ id: editing.id, data: productData })
    } else {
      createMutation.mutate(productData)
    }
  }

  const filteredProducts = (data?.data || []).filter((p) =>
    !search || p.name.toLowerCase().includes(search.toLowerCase())
  )

  const isSaving = createMutation.isPending || updateMutation.isPending
  const totalPages = data?.pagination.totalPages || 1

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Productos</h1>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-xl font-medium hover:bg-primary-dark transition"
        >
          <Plus className="w-4 h-4" /> Nuevo producto
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar producto..."
            className="pl-9 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
          />
        </div>
        <select
          value={storeFilter}
          onChange={(e) => { setStoreFilter(e.target.value); setPage(1) }}
          className="px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
        >
          <option value="">Todas las tiendas</option>
          {stores?.data.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-16">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700">No hay productos</h2>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-gray-100 bg-gray-50">
                  <th className="px-5 py-3 font-medium">Producto</th>
                  <th className="px-5 py-3 font-medium">Categoría</th>
                  <th className="px-5 py-3 font-medium">Precio</th>
                  <th className="px-5 py-3 font-medium">Disponible</th>
                  <th className="px-5 py-3 font-medium">Personaliz.</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        {p.image
                          ? <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
                          : <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0"><Package className="w-5 h-5 text-gray-400" /></div>}
                        <div>
                          <p className="font-medium text-gray-900">{p.name}</p>
                          <p className="text-gray-400 text-xs line-clamp-1">{p.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-gray-600">{p.category || '—'}</td>
                    <td className="px-5 py-3 font-medium">${p.price.toFixed(2)}</td>
                    <td className="px-5 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.isAvailable ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {p.isAvailable ? 'Sí' : 'No'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${p.hasCustomization ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'}`}>
                        {p.hasCustomization ? 'Sí' : 'No'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex gap-2 justify-end">
                        <button onClick={() => openEdit(p)} className="p-1.5 text-gray-400 hover:text-primary rounded-lg hover:bg-gray-100"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => setDeleteConfirm(p.id)} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-gray-100"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center gap-2">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-4 py-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50 text-sm">Anterior</button>
              <span className="px-4 py-2 text-sm text-gray-600">{page} / {totalPages}</span>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-4 py-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50 text-sm">Siguiente</button>
            </div>
          )}
        </>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">{editing ? 'Editar producto' : 'Nuevo producto'}</h2>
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
                { label: 'Nombre', key: 'name', placeholder: 'Nombre del producto' },
                { label: 'Precio ($)', key: 'price', placeholder: '0.00' },
                { label: 'Imagen (URL)', key: 'image', placeholder: 'https://...' },
              ].map(({ label, key, placeholder }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <input type="text" value={form[key as keyof ProductForm] as string}
                    onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                </div>
              ))}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Categoría</label>
                {categories?.data.length ? (
                  <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20">
                    <option value="">Sin categoría</option>
                    {categories.data.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                ) : (
                  <input type="text" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    placeholder="Categoría"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
                <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  rows={3} placeholder="Descripción del producto"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none" />
              </div>

              <div className="flex gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.isAvailable} onChange={(e) => setForm((f) => ({ ...f, isAvailable: e.target.checked }))} className="w-4 h-4 accent-primary" />
                  <span className="text-sm font-medium text-gray-700">Disponible</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.hasCustomization} onChange={(e) => setForm((f) => ({ ...f, hasCustomization: e.target.checked }))} className="w-4 h-4 accent-primary" />
                  <span className="text-sm font-medium text-gray-700">Personalizable</span>
                </label>
              </div>

              {form.hasCustomization && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Opciones de personalización (JSON)</label>
                  <textarea value={form.customizationOptionsJson} onChange={(e) => setForm((f) => ({ ...f, customizationOptionsJson: e.target.value }))}
                    rows={6} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none font-mono text-xs" />
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeModal} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50">Cancelar</button>
                <button type="submit" disabled={isSaving} className="flex-1 bg-primary text-white py-2.5 rounded-xl font-medium hover:bg-primary-dark disabled:opacity-60">
                  {isSaving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear producto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <h3 className="font-semibold text-gray-900 mb-2">¿Eliminar producto?</h3>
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
