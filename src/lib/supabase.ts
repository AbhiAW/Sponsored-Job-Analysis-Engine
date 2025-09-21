import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://hhclsgibmggfvmqtimlz.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhoY2xzZ2libWdnZnZtcXRpbWx6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgzODM5ODgsImV4cCI6MjA3Mzk1OTk4OH0.YMbKDpz-NEumUUP6KXWSqbeaVEQ3SFORfrimsHcph6c'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types based on our job_jobrole_sponsored table
export interface JobData {
  id: number
  company: string
  job_role_name: string
  title: string
  location: string
  date_posted: string | null
  sponsored_job: string
  job_description: string
  requirements: string
  salary_range: string
  experience_level: string
  job_type: string
  remote_work: string
  benefits: string
  application_deadline: string | null
  contact_email: string
  website: string
  url: string
  created_at: string
}

export interface DatabaseStats {
  totalJobs: number
  sponsoredJobs: number
  nonSponsoredJobs: number
  doesNotMention: number
  uniqueCompanies: number
  uniqueRoles: number
  uniqueLocations: number
  topCompanies: Array<{ company: string; count: number }>
  topRoles: Array<{ job_role_name: string; count: number }>
  topLocations: Array<{ location: string; count: number }>
}
