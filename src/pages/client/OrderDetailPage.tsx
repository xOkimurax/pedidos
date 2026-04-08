import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ordersApi } from '../../lib/api'
import type { OrderStatus } from '../../types'
import { Package, MapPin, CreditCard, ArrowLeft, X, CheckCircle, Clock, Truck } from 'lucide-react'

const statusLabels: Record<OrderStatus, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmado',
  preparing: 'Preparando',
  ready: 'Listo para retirar',
  delivering: 'En camino',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
}

const statusColors: Record<OrderStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  preparing: 'bg-orange-100 text-orange-700',
  ready: 'bg-purple-100 text-purple-700',
  delivering: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
}

const statusTimeline: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'ready', 'delivering', 'delivered']

const paymentLabels: Record<string, string> = {
  cash: 'Efectivo',
  transfer: 'Transferencia',
  card: 'Tarjeta',
  mp: 'Mercado Pago',
}

export function OrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => ordersApi.get(orderId!),
    enabled: !!orderId,
  })

  const cancelMutation = useMutation({
    mutationFn: () => ordersApi.cancel(orderId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', orderId] })
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      setShowCancelConfirm(false)
    },
  })

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8 animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-48" />
        <div className="h-32 bg-gray-200 rounded-xl" />
        <div className="h-48 bg-gray-200 rounded-xl" />
      </div>
    )
  }

  const order = data?.data
  if (!order) return null

  const timelineIndex = statusTimeline.indexOf(order.status)
  const canCancel = ['pending', 'confirmed'].includes(order.status)

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button onClick={() => navigate('/orders')} className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft className="w-4 h-4" />
        Mis pedidos
      </button>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pedido #{order.orderNumber}</h1>
          <p className="text-gray-500 text-sm mt-1">
            {new Date(order.createdAt).toLocaleDateString('es-AR', {
              day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
            })}
          </p>
        </div>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[order.status]}`}>
          {statusLabels[order.status]}
        </span>
      </div>

      {/* Timeline */}
      {order.status !== 'cancelled' && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
          <h2 className="font-semibold text-gray-900 mb-4">Estado del pedido</h2>
          <div className="relative">
            <div className="flex items-center justify-between">
              {statusTimeline.map((status, idx) => {
                const isActive = idx <= timelineIndex
                const isCurrent = idx === timelineIndex
                const icons = [Clock, CheckCircle, Package, Package, Truck, CheckCircle]
                const Icon = icons[idx]
                return (
                  <div key={status} className="flex flex-col items-center flex-1">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center z-10 ${
                      isActive ? 'bg-primary text-white' : 'bg-gray-100 text-gray-400'
                    } ${isCurrent ? 'ring-4 ring-primary/20' : ''}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <p className={`text-xs mt-2 text-center hidden sm:block ${isActive ? 'text-primary font-medium' : 'text-gray-400'}`}>
                      {statusLabels[status]}
                    </p>
                    {idx < statusTimeline.length - 1 && (
                      <div className={`absolute top-4 h-0.5 ${
                        idx < timelineIndex ? 'bg-primary' : 'bg-gray-200'
                      }`} style={{ left: `${(idx + 0.5) * (100 / statusTimeline.length)}%`, width: `${100 / statusTimeline.length}%` }} />
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* Items */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-4">
        <h2 className="font-semibold text-gray-900 mb-4">Productos</h2>
        <div className="space-y-4">
          {order.items.map((item) => (
            <div key={item.id} className="flex gap-4">
              {item.product?.image && (
                <img src={item.product.image} alt={item.product.name} className="w-16 h-16 object-cover rounded-lg flex-shrink-0" />
              )}
              <div className="flex-1">
                <p className="font-medium text-gray-900">{item.product?.name || 'Producto'}</p>
                <p className="text-sm text-gray-500">{item.quantity} × ${item.unitPrice.toFixed(2)}</p>
                {item.customizations.map((c, idx) => (
                  <p key={idx} className="text-xs text-gray-400">{c.optionName}: {c.value}</p>
                ))}
              </div>
              <p className="font-semibold text-gray-900">${item.totalPrice.toFixed(2)}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-200 mt-4 pt-4 space-y-1">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Subtotal</span>
            <span>${order.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>Envío</span>
            <span>{order.deliveryFee === 0 ? 'Gratis' : `$${order.deliveryFee.toFixed(2)}`}</span>
          </div>
          <div className="flex justify-between font-bold text-lg pt-1">
            <span>Total</span>
            <span className="text-primary">${order.total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Delivery & Payment */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        {order.deliveryAddress && (
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-2">
              <MapPin className="w-4 h-4 text-primary" /> Entrega
            </h3>
            <p className="text-sm text-gray-600">{order.deliveryAddress}</p>
            {order.deliveryNotes && <p className="text-xs text-gray-400 mt-1">{order.deliveryNotes}</p>}
          </div>
        )}
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-2">
            <CreditCard className="w-4 h-4 text-primary" /> Pago
          </h3>
          <p className="text-sm text-gray-600">{paymentLabels[order.paymentMethod] || order.paymentMethod}</p>
          <p className={`text-xs mt-1 font-medium ${order.paymentStatus === 'paid' ? 'text-green-600' : 'text-yellow-600'}`}>
            {order.paymentStatus === 'paid' ? 'Pagado' : 'Pendiente de pago'}
          </p>
        </div>
      </div>

      {/* Cancel */}
      {canCancel && (
        <div className="mt-4">
          {showCancelConfirm ? (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <p className="text-red-700 font-medium mb-3">¿Cancelar este pedido?</p>
              <div className="flex gap-3">
                <button
                  onClick={() => cancelMutation.mutate()}
                  disabled={cancelMutation.isPending}
                  className="bg-red-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-600 disabled:opacity-60"
                >
                  {cancelMutation.isPending ? 'Cancelando...' : 'Sí, cancelar'}
                </button>
                <button
                  onClick={() => setShowCancelConfirm(false)}
                  className="bg-white text-gray-700 px-4 py-2 rounded-lg text-sm font-medium border border-gray-200 hover:bg-gray-50"
                >
                  No, volver
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowCancelConfirm(true)}
              className="flex items-center gap-2 text-red-500 hover:text-red-600 text-sm font-medium"
            >
              <X className="w-4 h-4" />
              Cancelar pedido
            </button>
          )}
        </div>
      )}
    </div>
  )
}
