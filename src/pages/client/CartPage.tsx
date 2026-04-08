import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { ordersApi } from '../../lib/api'
import { useAuth } from '../../contexts/AuthContext'
import type { Product, OrderCustomization, PaymentMethod } from '../../types'
import { ShoppingCart, Minus, Plus, Trash2, MapPin, CreditCard } from 'lucide-react'

interface CartItem {
  product: Product
  quantity: number
  customizations: OrderCustomization[]
}

const paymentOptions: { value: PaymentMethod; label: string }[] = [
  { value: 'cash', label: 'Efectivo' },
  { value: 'transfer', label: 'Transferencia bancaria' },
  { value: 'card', label: 'Tarjeta' },
  { value: 'mp', label: 'Mercado Pago' },
]

export function CartPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [items, setItems] = useState<CartItem[]>((location.state as { cart?: CartItem[] })?.cart || [])
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [deliveryNotes, setDeliveryNotes] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash')
  const [orderNotes, setOrderNotes] = useState('')
  const [error, setError] = useState('')

  const storeId = items[0]?.product?.storeId

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const deliveryFee: number = 0
  const total = subtotal + deliveryFee

  const updateQty = (productId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) => i.product.id === productId ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i)
        .filter((i) => i.quantity > 0)
    )
  }

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId))
  }

  const mutation = useMutation({
    mutationFn: ordersApi.create,
    onSuccess: (res) => {
      navigate(`/orders/${res.data.id}`)
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Error al crear el pedido'
      setError(msg)
    },
  })

  const handleOrder = () => {
    setError('')
    if (!user) { navigate('/login'); return }
    if (items.length === 0) { setError('Tu carrito está vacío'); return }
    if (!deliveryAddress.trim()) { setError('La dirección de entrega es requerida'); return }
    if (!storeId) { setError('Error: no se pudo identificar la tienda'); return }
    mutation.mutate({
      storeId,
      items: items.map((i) => ({
        productId: i.product.id,
        quantity: i.quantity,
        customizations: i.customizations,
      })),
      deliveryAddress,
      deliveryNotes,
      paymentMethod,
      notes: orderNotes,
    })
  }

  if (items.length === 0 && !mutation.isSuccess) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-700">Tu carrito está vacío</h2>
        <p className="text-gray-500 mt-2">Explora nuestras tiendas y agrega productos.</p>
        <button
          onClick={() => navigate('/stores')}
          className="mt-6 bg-primary text-white px-6 py-3 rounded-xl font-medium hover:bg-primary-dark transition"
        >
          Ver tiendas
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Tu Carrito</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.product.id} className="bg-white rounded-xl border border-gray-200 p-4 flex gap-4">
              {item.product.image && (
                <img src={item.product.image} alt={item.product.name} className="w-20 h-20 object-cover rounded-lg flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900">{item.product.name}</h3>
                <p className="text-primary font-bold mt-1">${(item.product.price * item.quantity).toFixed(2)}</p>
                {item.customizations.length > 0 && (
                  <div className="mt-1 space-y-0.5">
                    {item.customizations.map((c, idx) => (
                      <p key={idx} className="text-xs text-gray-500">{c.optionName}: {c.value}</p>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex flex-col items-end gap-2">
                <button onClick={() => removeItem(item.product.id)} className="text-gray-400 hover:text-red-500">
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQty(item.product.id, -1)}
                    className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-6 text-center font-medium">{item.quantity}</span>
                  <button
                    onClick={() => updateQty(item.product.id, 1)}
                    className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Delivery */}
          <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary" />
              Dirección de entrega
            </h2>
            <div>
              <input
                type="text"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Calle, número, ciudad..."
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
              />
            </div>
            <div>
              <textarea
                value={deliveryNotes}
                onChange={(e) => setDeliveryNotes(e.target.value)}
                placeholder="Instrucciones adicionales (opcional)"
                rows={2}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition resize-none"
              />
            </div>
          </div>

          {/* Payment */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2 mb-4">
              <CreditCard className="w-5 h-5 text-primary" />
              Método de pago
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {paymentOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setPaymentMethod(opt.value)}
                  className={`py-3 px-4 rounded-xl border-2 font-medium text-sm transition ${
                    paymentMethod === opt.value
                      ? 'border-primary bg-primary/5 text-primary'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-3">Notas del pedido</h2>
            <textarea
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              placeholder="¿Alguna indicación especial? (opcional)"
              rows={3}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition resize-none"
            />
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-200 p-6 sticky top-24">
            <h2 className="font-semibold text-gray-900 text-lg mb-4">Resumen</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Envío</span>
                <span>{deliveryFee === 0 ? 'Gratis' : `$${deliveryFee.toFixed(2)}`}</span>
              </div>
              <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-primary">${total.toFixed(2)}</span>
              </div>
            </div>

            {error && (
              <div className="mt-4 bg-red-50 text-red-600 text-sm rounded-lg px-4 py-3 border border-red-200">
                {error}
              </div>
            )}

            <button
              onClick={handleOrder}
              disabled={mutation.isPending}
              className="w-full mt-6 bg-primary text-white py-3 rounded-xl font-medium hover:bg-primary-dark transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {mutation.isPending ? 'Procesando...' : 'Hacer Pedido'}
            </button>

            <button
              onClick={() => navigate(-1)}
              className="w-full mt-2 text-gray-500 py-2 text-sm hover:text-gray-700"
            >
              Seguir comprando
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
