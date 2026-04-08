// ============================================
// USER & AUTH
// ============================================
export interface User {
  id: string
  email: string
  name?: string
  image?: string
  role: 'admin' | 'client'
  createdAt: string
}

export interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  isAdmin: boolean
}

// ============================================
// STORES (SUCURSALES)
// ============================================
export interface Store {
  id: string
  name: string
  address: string
  phone: string
  logo?: string
  isActive: boolean
  openingHours: string
  deliveryZones: string[]
  createdAt: string
}

// ============================================
// PRODUCTS
// ============================================
export interface Product {
  id: string
  storeId: string
  name: string
  description: string
  price: number
  image?: string
  category: string
  isAvailable: boolean
  hasCustomization: boolean
  customizationOptions?: CustomizationOption[]
  createdAt: string
}

export interface CustomizationOption {
  id: string
  name: string
  type: 'text' | 'select' | 'color' | 'size' | 'file'
  required: boolean
  options?: string[]
  maxLength?: number
  price?: number
}

export interface ProductCategory {
  id: string
  storeId: string
  name: string
  description: string
  image?: string
  sortOrder: number
}

// ============================================
// ORDERS
// ============================================
export interface Order {
  id: string
  orderNumber: string
  storeId: string
  store?: Store
  clientId: string
  client?: User
  status: OrderStatus
  items: OrderItem[]
  subtotal: number
  deliveryFee: number
  total: number
  deliveryAddress?: string
  deliveryNotes?: string
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  customizations: OrderCustomization[]
  notes?: string
  createdAt: string
  updatedAt: string
}

export type OrderStatus = 
  | 'pending' 
  | 'confirmed' 
  | 'preparing' 
  | 'ready' 
  | 'delivering' 
  | 'delivered' 
  | 'cancelled'

export type PaymentMethod = 'cash' | 'transfer' | 'card' | 'mp'
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded'

export interface OrderItem {
  id: string
  orderId: string
  productId: string
  product?: Product
  quantity: number
  unitPrice: number
  totalPrice: number
  customizations: OrderCustomization[]
}

export interface OrderCustomization {
  optionId: string
  optionName: string
  value: string
  price: number
}

// ============================================
// CART
// ============================================
export interface CartItem {
  id: string
  product: Product
  quantity: number
  customizations: OrderCustomization[]
}

// ============================================
// REVIEWS
// ============================================
export interface Review {
  id: string
  orderId: string
  clientId: string
  client?: User
  storeId: string
  rating: number
  comment?: string
  createdAt: string
}

// ============================================
// API RESPONSE TYPES
// ============================================
export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface ApiError {
  message: string
  code?: string
}
