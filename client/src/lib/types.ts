/**
 * Frontend mirror of the backend types (see server/src/types.ts).
 * Kept in sync by hand — these shapes are what the API returns.
 */

export type Plan = 'free' | 'pro' | 'business'

export type GenerationStatus = 'draft' | 'building' | 'deployed' | 'failed'

export interface UserRecord {
  id: string
  email: string
  name: string
  avatar?: string
  googleId?: string
  credits: number
  plan: Plan
  createdAt: string
}

/** One entry in the agent's ReAct reasoning trace. */
export interface AgentStep {
  type: 'thought' | 'action' | 'observation'
  content: string
  tool?: string
}

/** Structured metadata the agent extracts from the prompt. */
export interface WebsiteSpec {
  name: string
  theme: string
  primaryColor: string
  sections: string[]
  features: string[]
  summary: string
}

export interface WebsiteFile {
  path: string
  content: string
}

export interface WebsiteRecord {
  id: string
  userId: string
  prompt: string
  name: string
  theme: string
  status: GenerationStatus
  spec?: WebsiteSpec
  files: WebsiteFile[]
  html: string
  deployUrl?: string
  steps: AgentStep[]
  creditsUsed: number
  createdAt: string
}

export interface CreditPack {
  id: string
  label: string
  credits: number
  priceUsd: number
}

/** Feature flags + pricing the backend exposes at /api/auth/config. */
export interface AuthConfig {
  googleEnabled: boolean
  aiEnabled: boolean
  stripeEnabled: boolean
  generationCost: number
}
