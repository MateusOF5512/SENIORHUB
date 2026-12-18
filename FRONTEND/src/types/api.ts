export type Page<T> = {
  items: T[]
  total: number
  page: number
  page_size: number
}

export type Category = {
  id: string
  slug: string
  name: string
  group: string
  group_label: string
  description: string
  professional_count: number
}

export type Professional = {
  id: string
  name: string
  photo_url?: string | null
  profession: string
  specialties: string[]
  category_ids: string[]
  category_group: string
  category_name: string
  city: string
  state: string
  region: string
  summary: string
  rating_avg: number
  review_count: number
  reference_price: number | null
  price_unit: string | null
  availability: string
  home_visit: boolean
  in_person: boolean
  remote_visit: boolean
  featured: boolean
  demonstrative: boolean
}

export type Review = {
  id: string
  author_name: string
  rating: number
  comment: string
  created_at: string
}

export type ProfessionalDetail = Professional & {
  bio: string
  experience: string
  years_active: number
  services: string[]
  education: string[]
  certifications: string[]
  courses: string[]
  regions_served: string[]
  schedule: string
  categories: Category[]
  reviews: Review[]
}

export type ElderlyPublic = {
  id: string
  full_name: string
  age: number | null
  relationship: string
  city: string
}

export type Elderly = {
  id: string
  client_id: string
  full_name: string
  birth_date: string
  age: number | null
  relationship: string
  city: string
  state: string
  address: string
  reference_contact: string
  notes: string
  mobility_aid: boolean
  needs_companion: boolean
  special_care: boolean
  home_care: boolean
  preferences: string
  created_at: string
}

export type ElderlyWrite = {
  full_name: string
  birth_date: string
  relationship: string
  city: string
  state: string
  address: string
  reference_contact: string
  notes: string
  mobility_aid: boolean
  needs_companion: boolean
  special_care: boolean
  home_care: boolean
  preferences: string
}

export type ClientPublic = {
  id: string
  name: string
  city: string
  state: string
}

export type Client = ClientPublic & {
  email: string
  phone: string
  photo_url?: string | null
  created_at: string
}

export type ClientWrite = {
  name: string
  email: string
  phone: string
  city: string
  state: string
}

export type Activity = { type: string; label: string; at: string }

export type Dashboard = {
  elderly_count: number
  jobs_count: number
  open_jobs_count: number
  favorites_count: number
  recent_activity: Activity[]
}

export type Job = {
  id: string
  client_id: string
  title: string
  category_id: string
  category_name: string
  category_group: string
  city: string
  state: string
  summary: string
  professional_type: string
  frequency: string
  schedule: string
  estimated_value: number
  price_unit: string
  created_at: string
  elderly_count: number
  status: string
  home_visit: boolean
  in_person: boolean
  remote_visit: boolean
}

export type JobDetail = Job & {
  specialty: string
  description: string
  address: string
  attendance_notes: string
  weekdays: string[]
  workload: string
  start_date: string
  duration: string
  payment_method: string
  requirements: string
  benefits: string
  updated_at: string
  elderly: ElderlyPublic[]
}

export type JobWrite = {
  client_id: string
  title: string
  category_id: string
  specialty: string
  description: string
  professional_type: string
  elderly_ids: string[]
  elderly_count: number
  city: string
  state: string
  address: string
  home_visit: boolean
  in_person: boolean
  remote_visit: boolean
  attendance_notes: string
  weekdays: string[]
  schedule: string
  workload: string
  frequency: string
  start_date: string
  duration: string
  estimated_value: number
  payment_method: string
  price_unit: string
  requirements: string
  benefits: string
}

export type Favorite = {
  id: string
  client_id: string
  professional_id: string
  created_at: string
  professional: Professional
}

export type Query = Record<string, string | number | boolean | null | undefined>
