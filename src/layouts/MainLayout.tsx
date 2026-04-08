import { Outlet, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { ShoppingCart, Store, ClipboardList, User, Menu, X, LogOut } from 'lucide-react'
import { useState } from 'react'

export function MainLayout() {
  const { user, isAdmin, signOut } = useAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Store className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl text-gray-900">PedidosApp</span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-6">
              <Link to="/stores" className="text-gray-600 hover:text-gray-900 transition">
                Tiendas
              </Link>
              {user ? (
                <>
                  <Link to="/orders" className="text-gray-600 hover:text-gray-900 transition flex items-center gap-1">
                    <ClipboardList className="w-4 h-4" />
                    Mis Pedidos
                  </Link>
                  <Link to="/cart" className="text-gray-600 hover:text-gray-900 transition flex items-center gap-1">
                    <ShoppingCart className="w-4 h-4" />
                    Carrito
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" className="text-primary hover:text-primary-dark font-medium">
                      Admin
                    </Link>
                  )}
                  <div className="flex items-center gap-3 border-l border-gray-200 pl-4">
                    <span className="text-sm text-gray-600">{user.name || user.email}</span>
                    <button
                      onClick={handleSignOut}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-3">
                  <Link to="/login" className="text-gray-600 hover:text-gray-900">
                    Iniciar Sesión
                  </Link>
                  <Link
                    to="/register"
                    className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition"
                  >
                    Registrarse
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile menu */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-gray-200">
              <div className="flex flex-col gap-4">
                <Link to="/stores" className="text-gray-600 hover:text-gray-900">Tiendas</Link>
                {user ? (
                  <>
                    <Link to="/orders" className="text-gray-600 hover:text-gray-900">Mis Pedidos</Link>
                    <Link to="/cart" className="text-gray-600 hover:text-gray-900">Carrito</Link>
                    {isAdmin && (
                      <Link to="/admin" className="text-primary font-medium">Panel Admin</Link>
                    )}
                    <button onClick={handleSignOut} className="text-left text-gray-400">
                      Cerrar Sesión
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="text-gray-600">Iniciar Sesión</Link>
                    <Link to="/register" className="text-primary font-medium">Registrarse</Link>
                  </>
                )}
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} PedidosApp. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  )
}
