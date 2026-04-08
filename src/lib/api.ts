import { api } from './insforge'
import type {
  Store, Product, ProductCategory, Order,
  OrderStatus, PaymentMethod, Review, PaginatedResponse,
  OrderCustomization
} from '../types'

// Helper: convert params object to Record<string, string>
function toParams(obj?: Record<string, unknown>): Record<string, string> | undefined {
  if (!obj) return undefined
  const result: Record<string, string> = {}
  for (const [k, v] of Object.entries(obj)) {
    if (v != null) result[k] = String(v)
  }
  return Object.keys(result).length ? result : undefined
}

// ============================================
// STORES
// ============================================
export const storesApi = {
  list: async (params?: { page?: number; limit?: number; isActive?: boolean }) => {
    const data = await api.get<PaginatedResponse<Store>>('/rest/stores', { params: toParams(params as Record<string, unknown>) })
    return data
  },

  get: async (id: string) => {
    const data = await api.get<{ data: Store }>(`/rest/stores/${id}`)
    return data
  },

  create: async (store: Partial<Store>) => {
    const data = await api.post<{ data: Store }>('/rest/stores', [store])
    return data
  },

  update: async (id: string, store: Partial<Store>) => {
    const data = await api.patch<{ data: Store }>(`/rest/stores/${id}`, store)
    return data
  },

  delete: async (id: string) => {
    const data = await api.delete(`/rest/stores/${id}`)
    return data
  },
}

// ============================================
// PRODUCTS
// ============================================
export const productsApi = {
  list: async (params?: {
    storeId?: string;
    category?: string;
    isAvailable?: boolean;
    page?: number;
    limit?: number
  }) => {
    const data = await api.get<PaginatedResponse<Product>>('/rest/products', { params: toParams(params as Record<string, unknown>) })
    return data
  },

  get: async (id: string) => {
    const data = await api.get<{ data: Product }>(`/rest/products/${id}`)
    return data
  },

  create: async (product: Partial<Product>) => {
    const data = await api.post<{ data: Product }>('/rest/products', [product])
    return data
  },

  update: async (id: string, product: Partial<Product>) => {
    const data = await api.patch<{ data: Product }>(`/rest/products/${id}`, product)
    return data
  },

  delete: async (id: string) => {
    const data = await api.delete(`/rest/products/${id}`)
    return data
  },
}

// ============================================
// CATEGORIES
// ============================================
export const categoriesApi = {
  list: async (params?: { storeId?: string }) => {
    const data = await api.get<PaginatedResponse<ProductCategory>>('/rest/categories', { params: toParams(params as Record<string, unknown>) })
    return data
  },

  create: async (category: Partial<ProductCategory>) => {
    const data = await api.post<{ data: ProductCategory }>('/rest/categories', [category])
    return data
  },

  update: async (id: string, category: Partial<ProductCategory>) => {
    const data = await api.patch<{ data: ProductCategory }>(`/rest/categories/${id}`, category)
    return data
  },

  delete: async (id: string) => {
    const data = await api.delete(`/rest/categories/${id}`)
    return data
  },
}

// ============================================
// ORDERS
// ============================================
export const ordersApi = {
  list: async (params?: {
    storeId?: string
    clientId?: string
    status?: OrderStatus
    page?: number
    limit?: number
  }) => {
    const data = await api.get<PaginatedResponse<Order>>('/rest/orders', { params: toParams(params as Record<string, unknown>) })
    return data
  },

  get: async (id: string) => {
    const data = await api.get<{ data: Order }>(`/rest/orders/${id}`)
    return data
  },

  create: async (order: {
    storeId: string
    items: Array<{
      productId: string
      quantity: number
      customizations: OrderCustomization[]
    }>
    deliveryAddress?: string
    deliveryNotes?: string
    paymentMethod: PaymentMethod
    notes?: string
  }) => {
    const data = await api.post<{ data: Order }>('/rest/orders', [order])
    return data
  },

  updateStatus: async (id: string, status: OrderStatus) => {
    const data = await api.patch<{ data: Order }>(`/rest/orders/${id}`, { status })
    return data
  },

  cancel: async (id: string, reason?: string) => {
    const data = await api.post(`/rest/orders/${id}/cancel`, { reason })
    return data
  },
}

// ============================================
// REVIEWS
// ============================================
export const reviewsApi = {
  list: async (params?: { storeId?: string; orderId?: string; page?: number; limit?: number }) => {
    const data = await api.get<PaginatedResponse<Review>>('/rest/reviews', { params: toParams(params as Record<string, unknown>) })
    return data
  },

  create: async (review: { orderId: string; rating: number; comment?: string }) => {
    const data = await api.post<{ data: Review }>('/rest/reviews', [review])
    return data
  },
}

// ============================================
// ADMIN REPORTS
// ============================================
export const reportsApi = {
  salesSummary: async (params?: { storeId?: string; from?: string; to?: string }) => {
    const data = await api.get('/rest/reports/sales-summary', { params: toParams(params as Record<string, unknown>) })
    return data
  },

  ordersByStatus: async (params?: { storeId?: string }) => {
    const data = await api.get('/rest/reports/orders-by-status', { params: toParams(params as Record<string, unknown>) })
    return data
  },

  topProducts: async (params?: { storeId?: string; limit?: number }) => {
    const data = await api.get('/rest/reports/top-products', { params: toParams(params as Record<string, unknown>) })
    return data
  },
}
