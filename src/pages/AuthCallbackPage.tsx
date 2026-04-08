import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { setToken } from '../lib/insforge'

export function AuthCallbackPage() {
  const navigate = useNavigate()

  useEffect(() => {
    // Parse token from URL hash or query params (InsForge OAuth callback)
    const hash = window.location.hash
    const params = new URLSearchParams(
      hash.startsWith('#') ? hash.slice(1) : window.location.search.slice(1)
    )
    const accessToken = params.get('access_token')
    if (accessToken) {
      setToken(accessToken)
    }
    navigate('/', { replace: true })
  }, [navigate])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto mb-4"></div>
        <p className="text-gray-500">Iniciando sesión...</p>
      </div>
    </div>
  )
}
