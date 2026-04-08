import { api } from './insforge'
import { 
  Store, Product, ProductCategory, Order, OrderItem, 
  OrderStatus, PaymentMethod, Review, PaginatedResponse,
  OrderCustomization
} from '../types'

// ============================================
// STORES
// ============================================
export const storesApi = {
  list: async (params?: { page?: number; limit?: number; isActive?: boolean }) => {
    const { data } = await api.get('/rest/stores', { params })
    return data as PaginatedResponse<Store>
  },

  get: async (id: string) => {
    const { data } = await api.get(`/rest/stores/${id}`)
    return data as { data: Store }
  },

  create: async (store: Partial<Store>) => {
    const { data } = await api.post('/rest/stores', [store])
    return data as { data: Store }
  },

  update: async (id: string, store: Partial<Store>) => {
    const { data } = await api.patch(`/rest/stores/${id}`, store)
    return data as { data: Store }
  },

  delete: async (id: string) => {
    const { data } = await api.delete(`/rest/stores/${id}`)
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
    const { data } = await api.get('/rest/products', { params })
    return data as PaginatedResponse<Product>
  },

  get: async (id: string) => {
    const { data } = await api.get(`/rest/products/${id}`)
    return data as { data: Product }
  },

  create: async (product: Partial<Product>) => {
    const { data } = await api.post('/rest/products', [product])
    return data as { data: Product }
  },

  update: async (id: string, product: Partial<Product>) => {
    const { data } = await api.patch(`/rest/products/${id}`, product)
    return data as { data: Product }
  },

  delete: async (id: string) => {
    const { data } = await api.delete(`/rest/products/${id}`)
    return data
  },
}

// ============================================
// CATEGORIES
// ============================================
export const categoriesApi = {
  list: async (params?: { storeId?: string }) => {
    const { data } = await api.get('/rest/categories', { params })
    return data as PaginatedResponse<ProductCategory>
  },

  create: async (category: Partial<ProductCategory>) => {
    const { data } = await api.post('/rest/categories', [category])
    return data as { data: ProductCategory }
  },

  update: async (id: string, category: Partial<ProductCategory>) => {
    const { data } = await api.patch(`/rest/categories/${id}`, category)
    return data as { data: ProductCategory }
  },

  delete: async (id: string) => {
    const { data } = await api.delete(`/rest/categories/${id}`)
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
    const { data } = await api.get('/rest/orders', { params })
    return data as PaginatedResponse<Order>
  },

  get: async (id: string) => {
    const { data } = await api.get(`/rest/orders/${id}`)
    return data as { data: Order }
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
    const { data } = await api.post('/rest/orders', [order])
    return data as { data: Order }
  },

  updateStatus: async (id: string, status: OrderStatus) => {
    const { data } = await api.patch(`/rest/orders/${id}`, { status })
    return data as { data: Order }
  },

  cancel: async (id: string, reason?: string) => {
    const { data } = await api.post(`/rest/orders/${id}/cancel`, { reason })
    return data
  },
}

// ============================================
// REVIEWS
// ============================================
export const reviewsApi = {
  list: async (params?: { storeId?: string; orderId?: string; page?: number; limit?: number }) => {
    const { data } = await api.get('/rest/reviews', { params })
    return data as PaginatedResponse<Review>
  },

  create: async (review: { orderId: string; rating: number; comment?: string }) => {
    const { data } = await api.post('/rest/reviews', [review])
    return data as { data: Review }
  },
}

// ============================================
// ADMIN REPORTS
// ============================================
export const reportsApi = {
  salesSummary: async (params?: { storeId?: string; from?: string; to?: string }) => {
    const { data } = await api.get('/rest/reports/sales-summary', { params })
    return data
  },

  ordersByStatus: async (params?: { storeId?: string }) => {
    const { data } = await api.get('/rest/reports/orders-by-status', { params })
    return data
  },

  topProducts: async (params?: { storeId?: string; limit?: number }) => {
    const { data } = await api.get('/rest/reports/top-products', { params })
    return data
  },
}
