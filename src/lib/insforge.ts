import InsForgeClient from '@insforge/sdk'

// InsForge client configuration
// API: https://b86wubxp.us-east.insforge.app
export const insforge = new InsForgeClient({
  baseUrl: import.meta.env.VITE_INSFORGE_URL || 'https://b86wubxp.us-east.insforge.app',
  anonKey: import.meta.env.VITE_INSFORGE_API_KEY || '',
})

export const api = insforge.getHttpClient()
export const auth = insforge.auth

// Helper to get auth token
export function getToken() {
  return localStorage.getItem('insforge_token')
}

// Helper to set auth token
export function setToken(token: string) {
  localStorage.setItem('insforge_token', token)
}

// Helper to clear auth token
export function clearToken() {
  localStorage.removeItem('insforge_token')
}
