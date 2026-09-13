// frontend/src/types/index.ts
export interface DigitalSelf {
  id: string
  user_id: string
  age?: number
  languages: string[]
  personality: Personality
  values: Value[]
  goals: Goal[]
  fears: Fear[]
  habits: Habits
  is_complete: boolean
}

export interface Personality {
  risk_tolerance: number
  decision_style: string
  stress_response: string
  social_preference: number
}

export interface Value {
  type: string
  priority: number
  source: string
}

export interface Goal {
  description: string
  timeline: string
  priority: number
}

export interface Fear {
  type: string
  intensity: number
  description: string
}

export interface Habits {
  sleep: { hours: number, regularity: number }
  exercise: { frequency: string }
  reading: { hours: number }
  screen_time: { hours: number }
}