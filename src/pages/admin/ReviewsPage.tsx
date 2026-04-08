import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { reviewsApi, storesApi } from '../../lib/api'
import { Star } from 'lucide-react'

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
        />
      ))}
    </div>
  )
}

export function AdminReviewsPage() {
  const [storeFilter, setStoreFilter] = useState('')
  const [ratingFilter, setRatingFilter] = useState<number | ''>('')
  const [page, setPage] = useState(1)
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({})
  const [replying, setReplying] = useState<string | null>(null)

  const { data: stores } = useQuery({
    queryKey: ['admin-stores-list'],
    queryFn: () => storesApi.list({ limit: 100 }),
  })

  const { data, isLoading } = useQuery({
    queryKey: ['admin-reviews', storeFilter, page],
    queryFn: () => reviewsApi.list({ storeId: storeFilter || undefined, page, limit: 20 }),
  })

  const reviews = (data?.data || []).filter(
    (r) => !ratingFilter || r.rating === Number(ratingFilter)
  )
  const totalPages = data?.pagination.totalPages || 1

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Reseñas</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <select value={storeFilter} onChange={(e) => { setStoreFilter(e.target.value); setPage(1) }}
          className="px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm">
          <option value="">Todas las tiendas</option>
          {stores?.data.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select value={ratingFilter} onChange={(e) => setRatingFilter(e.target.value ? Number(e.target.value) : '')}
          className="px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm">
          <option value="">Todas las calificaciones</option>
          {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} estrella{r !== 1 ? 's' : ''}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse h-28" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-16">
          <Star className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700">No hay reseñas</h2>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-medium flex-shrink-0">
                    {review.client?.name?.[0] || review.client?.email?.[0] || '?'}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{review.client?.name || review.client?.email || 'Cliente'}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(review.createdAt).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <StarRating rating={review.rating} />
              </div>

              {review.comment && (
                <p className="mt-3 text-gray-600 text-sm">{review.comment}</p>
              )}

              {/* Reply section */}
              {replying === review.id ? (
                <div className="mt-4 space-y-2">
                  <textarea
                    value={replyTexts[review.id] || ''}
                    onChange={(e) => setReplyTexts((prev) => ({ ...prev, [review.id]: e.target.value }))}
                    placeholder="Escribe tu respuesta..."
                    rows={3}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm resize-none"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => setReplying(null)}
                      className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={() => {
                        // Respond API not available yet — log for now
                        console.log('Reply to review', review.id, replyTexts[review.id])
                        setReplying(null)
                      }}
                      className="px-4 py-2 text-sm bg-primary text-white rounded-lg hover:bg-primary-dark"
                    >
                      Responder
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setReplying(review.id)}
                  className="mt-3 text-sm text-primary hover:underline"
                >
                  Responder
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-4 py-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50 text-sm">Anterior</button>
          <span className="px-4 py-2 text-sm text-gray-600">{page} / {totalPages}</span>
          <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-4 py-2 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50 text-sm">Siguiente</button>
        </div>
      )}
    </div>
  )
}
