import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { storesApi } from '../../lib/api'
import { Store, ArrowRight, MapPin, Clock } from 'lucide-react'

export function HomePage() {
  const { data, isLoading } = useQuery({
    queryKey: ['stores'],
    queryFn: () => storesApi.list({ isActive: true, limit: 6 }),
  })

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 to-primary/5 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Pedidos fácil y rápido
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Encuentra tus tiendas favoritas, personaliza tus pedidos y recibe en la puerta de tu casa
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              to="/stores"
              className="bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-dark transition flex items-center gap-2"
            >
              Ver Tiendas <ArrowRight className="w-5 h-5" />
            </Link>
            {!false && (
              <Link
                to="/register"
                className="bg-white text-gray-900 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition border border-gray-200"
              >
                Crear Cuenta
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Featured Stores */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Tiendas Destacadas</h2>
            <Link to="/stores" className="text-primary hover:text-primary-dark font-medium flex items-center gap-1">
              Ver todas <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-xl border border-gray-200 h-48 animate-pulse" />
              ))}
            </div>
          ) : data?.data.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Store className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No hay tiendas disponibles todavía</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {data?.data.map((store) => (
                <Link
                  key={store.id}
                  to={`/stores/${store.id}`}
                  className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow group"
                >
                  <div className="h-40 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                    {store.logo ? (
                      <img src={store.logo} alt={store.name} className="h-full w-full object-cover" />
                    ) : (
                      <Store className="w-16 h-16 text-gray-400" />
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-lg text-gray-900 group-hover:text-primary transition">
                      {store.name}
                    </h3>
                    <div className="mt-2 space-y-1 text-sm text-gray-500">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        {store.address}
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        {store.openingHours}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-12">¿Por qué elegirnos?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: 'Fácil de usar', desc: 'Interfaz intuitiva para hacer tu pedido en minutos' },
              { title: 'Personalización completa', desc: 'Adapta cada producto a tu gusto con opciones de personalización' },
              { title: 'Seguimiento en tiempo real', desc: 'Ve el estado de tu pedido en cada momento' },
            ].map((feature) => (
              <div key={feature.title} className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Store className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold text-lg text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
