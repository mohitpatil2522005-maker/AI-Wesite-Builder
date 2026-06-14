import axios, { AxiosError } from 'axios'
import type {
  AuthConfig,
  CreditPack,
  UserRecord,
  WebsiteRecord,
} from './types'

/** Where we keep the JWT between page reloads. */
export const TOKEN_KEY = 'awb_token'

/**
 * A single axios instance for the whole app.
 * `baseURL` is empty because Vite proxies `/api` to the Express server in dev
 * (see vite.config.ts). In production the API can sit behind the same origin.
 */
export const http = axios.create({ baseURL: '' })

// Attach the saved JWT to every request (if we have one).
http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

/** Pull a human-friendly message out of an axios error. */
export function apiErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (error instanceof AxiosError) {
    return (error.response?.data as { error?: string })?.error || error.message || fallback
  }
  if (error instanceof Error) return error.message
  return fallback
}

/** Raised when the user does not have enough credits (HTTP 402). */
export class InsufficientCreditsError extends Error {
  needed: number;
  available: number;
  constructor(needed: number, available: number) {
    super('Not enough credits')
    this.name = 'InsufficientCreditsError'
    this.needed = needed
    this.available = available
  }
}

/* ------------------------------- Auth ---------------------------------- */

export const authApi = {
  async getConfig(): Promise<AuthConfig> {
    const { data } = await http.get<AuthConfig>('/api/auth/config')
    return data
  },
  async demoLogin(email: string, name: string): Promise<{ token: string; user: UserRecord }> {
    const { data } = await http.post('/api/auth/demo', { email, name })
    return data
  },
  async me(): Promise<UserRecord> {
    const { data } = await http.get<{ user: UserRecord }>('/api/auth/me')
    return data.user
  },
  googleLoginUrl(): string {
    return '/api/auth/google'
  },
}

/* ------------------------------ Websites -------------------------------- */

export const websiteApi = {
  async generate(prompt: string): Promise<{ website: WebsiteRecord; remainingCredits: number }> {
    try {
      const { data } = await http.post('/api/websites/generate', { prompt })
      return data
    } catch (error) {
      if (error instanceof AxiosError && error.response?.status === 402) {
        const body = error.response.data as { needed: number; available: number }
        throw new InsufficientCreditsError(body.needed, body.available)
      }
      throw error
    }
  },
  async list(): Promise<WebsiteRecord[]> {
    const { data } = await http.get<{ websites: WebsiteRecord[] }>('/api/websites')
    return data.websites
  },
  async get(id: string): Promise<WebsiteRecord> {
    const { data } = await http.get<{ website: WebsiteRecord }>(`/api/websites/${id}`)
    return data.website
  },
}

/* ------------------------------- Billing -------------------------------- */

export const billingApi = {
  async packs(): Promise<CreditPack[]> {
    const { data } = await http.get<{ packs: CreditPack[] }>('/api/billing/packs')
    return data.packs
  },
  async checkout(
    packId: string,
  ): Promise<{ mock: boolean; url: string; credits?: number }> {
    const { data } = await http.post('/api/billing/checkout', { packId })
    return data
  },
}
