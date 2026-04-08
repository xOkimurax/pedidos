import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { storesApi, productsApi, categoriesApi } from '../../lib/api'
import { useAuth } from '../../contexts/AuthContext'
import { Store, Plus, Minus, ShoppingCart, Check } from 'lucide-react'
import { Product, OrderCustomization } from '../../types'

export function StoreDetailPage() {
  const { storeId } = useParams<{ storeId: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [cart, setCart] = useState<{
    product: Product
    quantity: number
    customizations: OrderCustomization[]
  }[]>([])
  const [showCustomization, setShowCustomization] = useState<Product | null>(null)

  const { data: store } = useQuery({
    queryKey: ['store', storeId],
    queryFn: () => storesApi.get(storeId!),
    enabled: !!storeId,
  })

  const { data: products } = useQuery({
    queryKey: ['products', storeId],
    queryFn: () => productsApi.list({ storeId, isAvailable: true, limit: 100 }),
    enabled: !!storeId,
  })

  const { data: categories } = useQuery({
    queryKey: ['categories', storeId],
    queryFn: () => categoriesApi.list({ storeId }),
    enabled: !!storeId,
  })

  const allCategories = categories?.data || []
  const filteredProducts = selectedCategory
    ? products?.data.filter((p) => p.category === selectedCategory)
    : products?.data || []

  const addToCart = (product: Product, quantity = 1, customizations: OrderCustomization[] = []) => {
    setCart((prev) => {
      const existing = prev.findIndex(
        (c) => c.product.id === product.id
      )
      if (existing >= 0) {
        const updated = [...prev]
        updated[existing].quantity += quantity
        return updated
      }
      return [...prev, { product, quantity, customizations }]
    })
  }

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.product.id === productId
            ? { ...c, quantity: Math.max(1, c.quantity + delta) }
            : c
        )
        .filter((c) => c.quantity > 0)
    )
  }

  const cartTotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  )

  if (!store?.data) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Store Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
        <div className="flex items-start gap-6">
          <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center overflow-hidden">
            {store.data.logo ? (
              <img src={store.data.logo} alt={store.data.name} className="w-full h-full object-cover" />
            ) : (
              <Store className="w-12 h-12 text-gray-400" />
            )}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">{store.data.name}</h1>
            <p className="text-gray-600 mt-1">{store.data.address}</p>
            <p className="text-gray-500 text-sm mt-1">Horario: {store.data.openingHours}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Products */}
        <div className="flex-1">
          {/* Categories */}
          {allCategories.length > 0 && (
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-4 py-2 rounded-lg whitespace-nowrap transition ${
                  !selectedCategory
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                Todos
              </button>
              {allCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`px-4 py-2 rounded-lg whitespace-nowrap transition ${
                    selectedCategory === cat.name
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}

          {/* Products Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredProducts.map((product) => (
              <div key={product.id} className="bg-white rounded-xl border border-gray-200 p-4">
                {product.image && (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-40 object-cover rounded-lg mb-4"
                  />
                )}
                <h3 className="font-semibold text-gray-900">{product.name}</h3>
                <p className="text-gray-500 text-sm mt-1 line-clamp-2">{product.description}</p>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-lg font-bold text-primary">
                    ${product.price.toFixed(2)}
                  </span>
                  <div className="flex gap-2">
                    {product.hasCustomization ? (
                      <button
                        onClick={() => setShowCustomization(product)}
                        className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition"
                      >
                        Personalizar
                      </button>
                    ) : (
                      <button
                        onClick={() => addToCart(product)}
                        className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition flex items-center gap-2"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        Agregar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cart Sidebar */}
        {cart.length > 0 && (
          <div className="w-80 bg-white rounded-xl border border-gray-200 p-4 h-fit sticky top-24">
            <h3 className="font-semibold text-lg text-gray-900 mb-4">Tu Pedido</h3>
            <div className="space-y-4">
              {cart.map((item) => (
                <div key={item.product.id} className="flex gap-3">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{item.product.name}</p>
                    <p className="text-primary font-semibold text-sm">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.product.id, -1)}
                      className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-6 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product.id, 1)}
                      className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-200 mt-4 pt-4">
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-primary">${cartTotal.toFixed(2)}</span>
              </div>
              <button
                onClick={() => navigate('/cart', { state: { cart } })}
                className="w-full mt-4 bg-primary text-white py-3 rounded-lg font-medium hover:bg-primary-dark transition flex items-center justify-center gap-2"
              >
                <Check className="w-5 h-5" />
                Confirmar Pedido
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
