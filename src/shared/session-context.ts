import { createContext, useContext } from 'react'
import type { Schemas } from '../api/client'
export type User = Schemas['CurrentUser']
export type Session = { user: User | null; loading: boolean; error: Error | null; refresh: () => Promise<unknown>; login: (email: string, password: string) => Promise<void>; logout: () => Promise<void> }
export function safeReturnTo(target: string | null) {
  const fallback = '/mi-cuenta'
  if (!target?.startsWith('/') || target.startsWith('//') || target.includes('\\') || target !== target.trim()) return fallback
  try {
    const url = new URL(target, window.location.origin)
    if (url.origin !== window.location.origin || url.pathname.startsWith('//')) return fallback
    if (/^\/(ingresar|registro|recuperar-acceso|restablecer-acceso|verificar-correo)(\/|$)/i.test(url.pathname)) return fallback
    return url.pathname + url.search
  } catch { return fallback }
}
export const Context =createContext<Session | null>(null)
export function useSession() { const value = useContext(Context); if (!value) throw new Error('Falta SessionProvider'); return value }
