import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ordersApi } from '../../lib/api'
import type { OrderStatus } from '../../types'
import { ArrowLeft, MapPin, CreditCard, User, Package } from 'lucide-react'

const statusLabels: Record<OrderStatus, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmado',
  preparing: 'Preparando',
  ready: 'Listo',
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

const paymentLabels: Record<string, string> = {
  cash: 'Efectivo',
  transfer: 'Transferencia',
  card: 'Tarjeta',
  mp: 'Mercado Pago',
}

type StatusAction = {
  label: string
  nextStatus: OrderStatus
  color: string
}

const statusActions: Partial<Record<OrderStatus, StatusAction[]>> = {
  pending: [
    { label: 'Confirmar', nextStatus: 'confirmed', color: 'bg-blue-500 hover:bg-blue-600' },
    { label: 'Cancelar', nextStatus: 'cancelled', color: 'bg-red-500 hover:bg-red-600' },
  ],
  confirmed: [
    { label: 'Empezar preparación', nextStatus: 'preparing', color: 'bg-orange-500 hover:bg-orange-600' },
    { label: 'Cancelar', nextStatus: 'cancelled', color: 'bg-red-500 hover:bg-red-600' },
  ],
  preparing: [
    { label: 'Marcar como listo', nextStatus: 'ready', color: 'bg-purple-500 hover:bg-purple-600' },
  ],
  ready: [
    { label: 'Enviando', nextStatus: 'delivering', color: 'bg-indigo-500 hover:bg-indigo-600' },
    { label: 'Entregado (retiro en local)', nextStatus: 'delivered', color: 'bg-green-500 hover:bg-green-600' },
  ],
  delivering: [
    { label: 'Marcar entregado', nextStatus: 'delivered', color: 'bg-green-500 hover:bg-green-600' },
  ],
}

export function AdminOrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-order', orderId],
    queryFn: () => ordersApi.get(orderId!),
    enabled: !!orderId,
  })

  const statusMutation = useMutation({
    mutationFn: (status: OrderStatus) => ordersApi.updateStatus(orderId!, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-order', orderId] })
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
      queryClient.invalidateQueries({ queryKey: ['admin-orders-recent'] })
    },
  })

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-48" />
        <div className="h-32 bg-gray-200 rounded-xl" />
        <div className="h-48 bg-gray-200 rounded-xl" />
      </div>
    )
  }

  const order = data?.data
  if (!order) return null

  const actions = statusActions[order.status] || []

  return (
    <div className="space-y-6 max-w-4xl">
      <button onClick={() => navigate('/admin/orders')} className="flex items-center gap-2 text-gray-500 hover:text-gray-700">
        <ArrowLeft className="w-4 h-4" /> Volver a pedidos
      </button>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pedido #{order.orderNumber}</h1>
          <p className="text-gray-500 text-sm mt-1">
            {new Date(order.createdAt).toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
        <div className="flex flex-col items-end gap-3">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[order.status]}`}>
            {statusLabels[order.status]}
          </span>
          {actions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {actions.map((action) => (
                <button
                  key={action.nextStatus}
                  onClick={() => statusMutation.mutate(action.nextStatus)}
                  disabled={statusMutation.isPending}
                  className={`${action.color} text-white px-4 py-2 rounded-xl text-sm font-medium transition disabled:opacity-60`}
                >
                  {statusMutation.isPending ? '...' : action.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Client */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-3">
            <User className="w-4 h-4 text-primary" /> Cliente
          </h3>
          <p className="text-gray-700 font-medium">{order.client?.name || '—'}</p>
          <p className="text-gray-500 text-sm">{order.client?.email || '—'}</p>
        </div>

        {/* Delivery */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-3">
            <MapPin className="w-4 h-4 text-primary" /> Entrega
          </h3>
          {order.deliveryAddress ? (
            <>
              <p className="text-gray-700 text-sm">{order.deliveryAddress}</p>
              {order.deliveryNotes && <p className="text-gray-500 text-xs mt-1">{order.deliveryNotes}</p>}
            </>
          ) : (
            <p className="text-gray-500 text-sm">Retiro en local</p>
          )}
        </div>

        {/* Payment */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 flex items-center gap-2 mb-3">
            <CreditCard className="w-4 h-4 text-primary" /> Pago
          </h3>
          <p className="text-gray-700 text-sm">{paymentLabels[order.paymentMethod] || order.paymentMethod}</p>
          <p className={`text-xs mt-1 font-medium ${order.paymentStatus === 'paid' ? 'text-green-600' : 'text-yellow-600'}`}>
            {order.paymentStatus === 'paid' ? 'Pagado' : 'Pendiente de pago'}
          </p>
        </div>
      </div>

      {/* Items */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
          <Package className="w-4 h-4 text-primary" /> Productos
        </h2>
        <div className="space-y-4">
          {order.items.map((item) => (
            <div key={item.id} className="flex gap-4 pb-4 border-b border-gray-100 last:border-0 last:pb-0">
              {item.product?.image && (
                <img src={item.product.image} alt={item.product.name} className="w-14 h-14 object-cover rounded-lg flex-shrink-0" />
              )}
              <div className="flex-1">
                <p className="font-medium text-gray-900">{item.product?.name || 'Producto'}</p>
                <p className="text-sm text-gray-500">{item.quantity} × ${item.unitPrice.toFixed(2)}</p>
                {item.customizations.map((c, idx) => (
                  <p key={idx} className="text-xs text-gray-400">{c.optionName}: {c.value}{c.price > 0 ? ` (+$${c.price.toFixed(2)})` : ''}</p>
                ))}
              </div>
              <p className="font-semibold text-gray-900 whitespace-nowrap">${item.totalPrice.toFixed(2)}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-200 mt-4 pt-4 space-y-1">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Subtotal</span><span>${order.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>Envío</span><span>{order.deliveryFee === 0 ? 'Gratis' : `$${order.deliveryFee.toFixed(2)}`}</span>
          </div>
          <div className="flex justify-between font-bold text-lg pt-1">
            <span>Total</span><span className="text-primary">${order.total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {order.notes && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold text-gray-900 mb-2">Notas del cliente</h3>
          <p className="text-gray-600 text-sm">{order.notes}</p>
        </div>
      )}
    </div>
  )
}
