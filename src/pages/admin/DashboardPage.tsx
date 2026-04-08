import { useQuery } from '@tanstack/react-query'
import { ordersApi, reportsApi } from '../../lib/api'
import type { OrderStatus } from '../../types'
import { TrendingUp, ShoppingBag, Clock, DollarSign, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'

const statusColors: Record<string, string> = {
  pending: '#f59e0b',
  confirmed: '#3b82f6',
  preparing: '#f97316',
  ready: '#8b5cf6',
  delivering: '#6366f1',
  delivered: '#10b981',
  cancelled: '#ef4444',
}

const statusLabels: Record<string, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmado',
  preparing: 'Preparando',
  ready: 'Listo',
  delivering: 'En camino',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
}

const orderStatusBadge: Record<OrderStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  preparing: 'bg-orange-100 text-orange-700',
  ready: 'bg-purple-100 text-purple-700',
  delivering: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
}

export function DashboardPage() {
  const navigate = useNavigate()

  const { data: salesData } = useQuery({
    queryKey: ['reports', 'sales'],
    queryFn: () => reportsApi.salesSummary(),
  })

  const { data: statusData } = useQuery({
    queryKey: ['reports', 'status'],
    queryFn: () => reportsApi.ordersByStatus(),
  })

  useQuery({
    queryKey: ['reports', 'top-products'],
    queryFn: () => reportsApi.topProducts({ limit: 5 }),
  })

  const { data: recentOrders, isLoading: ordersLoading } = useQuery({
    queryKey: ['admin-orders-recent'],
    queryFn: () => ordersApi.list({ limit: 8 }),
  })

  // Stat cards using whatever the API provides or defaults
  const summary = (salesData as { data?: Record<string, unknown> } | undefined)?.data || {}
  const statCards = [
    {
      label: 'Total pedidos',
      value: (summary.totalOrders as number | undefined) ?? recentOrders?.pagination?.total ?? '—',
      icon: ShoppingBag,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      label: 'Ingresos totales',
      value: summary.totalRevenue != null ? `$${Number(summary.totalRevenue).toFixed(2)}` : '—',
      icon: DollarSign,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
    {
      label: 'Pedidos pendientes',
      value: (summary.pendingOrders as number | undefined) ?? '—',
      icon: Clock,
      color: 'text-yellow-600',
      bg: 'bg-yellow-50',
    },
    {
      label: 'Crecimiento',
      value: summary.growth != null ? `${summary.growth}%` : '—',
      icon: TrendingUp,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
    },
  ]

  // Pie chart data from ordersByStatus report
  const statusTyped = statusData as { data?: Record<string, number> } | undefined
  const pieData = statusTyped?.data
    ? Object.entries(statusTyped.data).map(([key, val]) => ({
        name: statusLabels[key] || key,
        value: val,
        fill: statusColors[key] || '#ccc',
      }))
    : []

  // Bar chart — sales summary might provide daily/monthly breakdown
  const salesTyped = salesData as { data?: { byDay?: { name: string; ventas: number }[]; byMonth?: { name: string; ventas: number }[] } } | undefined
  const barData: { name: string; ventas: number }[] = salesTyped?.data?.byDay || salesTyped?.data?.byMonth || []

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.label}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
                </div>
                <div className={`${card.bg} p-2 rounded-lg`}>
                  <Icon className={`w-6 h-6 ${card.color}`} />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {barData.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Ventas</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="ventas" fill="var(--color-primary, #6366f1)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {pieData.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Pedidos por estado</h2>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={entry.fill} />
                  ))}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Pedidos recientes</h2>
          <button
            onClick={() => navigate('/admin/orders')}
            className="text-primary text-sm flex items-center gap-1 hover:underline"
          >
            Ver todos <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {ordersLoading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-10 bg-gray-100 rounded animate-pulse" />
            ))}
          </div>
        ) : recentOrders?.data.length === 0 ? (
          <div className="p-8 text-center text-gray-400">No hay pedidos aún.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-gray-100">
                  <th className="px-6 py-3 font-medium">N° Pedido</th>
                  <th className="px-6 py-3 font-medium">Cliente</th>
                  <th className="px-6 py-3 font-medium">Total</th>
                  <th className="px-6 py-3 font-medium">Estado</th>
                  <th className="px-6 py-3 font-medium">Fecha</th>
                  <th className="px-6 py-3" />
                </tr>
              </thead>
              <tbody>
                {recentOrders?.data.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => navigate(`/admin/orders/${order.id}`)}
                    className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer"
                  >
                    <td className="px-6 py-3 font-medium">#{order.orderNumber}</td>
                    <td className="px-6 py-3 text-gray-600">{order.client?.name || order.client?.email || '—'}</td>
                    <td className="px-6 py-3 font-medium">${order.total.toFixed(2)}</td>
                    <td className="px-6 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${orderStatusBadge[order.status]}`}>
                        {statusLabels[order.status]}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString('es-AR')}
                    </td>
                    <td className="px-6 py-3">
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
