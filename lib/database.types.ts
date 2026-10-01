export type AuthProvider = 'kakao' | 'email'

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type ProfileRow = {
  id: string
  display_name: string | null
  provider: AuthProvider
  created_at: string
  updated_at: string
  subscription_interests?: string[]
  life_situation?: string | null
}

export type UserSajuProfileRow = {
  id: string
  user_id: string
  name: string
  birth_year: number
  birth_month: number
  birth_day: number
  calendar_type: 'solar' | 'lunar'
  is_leap_month: boolean
  birth_hour: number
  /** 실제 분 0~59. 마이그레이션 전 행은 없을 수 있어 읽을 때 0으로 본다. */
  birth_minute?: number
  /** 시진 이름. 출생시간 모름이면 null */
  time_branch?: string | null
  gender: 'male' | 'female'
  region: string
  city_offset_min: number
  created_at: string
  updated_at: string
}

export type UserSavedReportRow = {
  id: string
  user_id: string | null
  claim_token: string
  product_key: string
  title: string
  form_values: Json
  additional_answers: Json
  saju_result: Json
  listed_amount: number
  access_source: string
  created_at: string
  updated_at: string
}

export type UserSavedReportListItem = Pick<
  UserSavedReportRow,
  'id' | 'title' | 'listed_amount' | 'product_key' | 'created_at'
>

export type SubscriptionPlan = 'monthly' | 'annual'
export type SubscriptionStatus = 'active' | 'canceled' | 'expired'

export type UserSubscriptionRow = {
  id: string
  user_id: string
  plan: SubscriptionPlan
  status: SubscriptionStatus
  amount_charged: number
  current_period_start: string
  current_period_end: string
  theme_credit_remaining: number
  created_at: string
  updated_at: string
}

export type UserOrderRow = {
  id: string
  user_id: string
  product_key: string
  title: string
  amount: number
  original_amount: number
  access_source: string
  created_at: string
}

export type ThemeQuote = {
  logged_in: boolean
  amount: number
  original_amount: number
  use_credit: boolean
  subscriber_discount: boolean
  theme_credit_remaining: number
}

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow
        Insert: {
          id: string
          display_name?: string | null
          provider?: AuthProvider
          created_at?: string
          updated_at?: string
          subscription_interests?: string[]
          life_situation?: string | null
        }
        Update: {
          display_name?: string | null
          provider?: AuthProvider
          updated_at?: string
          subscription_interests?: string[]
          life_situation?: string | null
        }
        Relationships: []
      }
      user_saju_profiles: {
        Row: UserSajuProfileRow
        Insert: Omit<UserSajuProfileRow, 'id' | 'created_at' | 'updated_at'> & {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Omit<UserSajuProfileRow, 'id' | 'user_id' | 'created_at'>>
        Relationships: []
      }
      user_saved_reports: {
        Row: UserSavedReportRow
        Insert: Omit<UserSavedReportRow, 'id' | 'created_at' | 'updated_at'> & {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Omit<UserSavedReportRow, 'id' | 'created_at'>>
        Relationships: []
      }
      user_subscriptions: {
        Row: UserSubscriptionRow
        Insert: Omit<UserSubscriptionRow, 'id' | 'created_at' | 'updated_at'> & {
          id?: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Omit<UserSubscriptionRow, 'id' | 'user_id' | 'created_at'>>
        Relationships: []
      }
      user_orders: {
        Row: UserOrderRow
        Insert: Omit<UserOrderRow, 'id' | 'created_at'> & {
          id?: string
          created_at?: string
        }
        Update: Partial<Omit<UserOrderRow, 'id' | 'user_id' | 'created_at'>>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      save_saju_report: {
        Args: {
          p_claim_token: string
          p_title: string
          p_form_values: Json
          p_additional: Json
          p_saju_result: Json
        }
        Returns: string
      }
      claim_saved_reports: {
        Args: { p_tokens: string[] }
        Returns: number
      }
      activate_subscription: {
        Args: { p_plan: string }
        Returns: Json
      }
      quote_theme_report: {
        Args: Record<string, never>
        Returns: Json
      }
      unlock_theme_report: {
        Args: Record<string, never>
        Returns: Json
      }
      is_app_admin: {
        Args: Record<string, never>
        Returns: boolean
      }
      admin_session: {
        Args: Record<string, never>
        Returns: Json
      }
      claim_first_admin: {
        Args: Record<string, never>
        Returns: Json
      }
      grant_app_admin: {
        Args: { p_user_id: string }
        Returns: Json
      }
      admin_overview: {
        Args: Record<string, never>
        Returns: Json
      }
      admin_list_members: {
        Args: Record<string, never>
        Returns: Json
      }
      admin_member_detail: {
        Args: { p_user_id: string }
        Returns: Json
      }
      admin_list_subscriptions: {
        Args: Record<string, never>
        Returns: Json
      }
      admin_list_orders: {
        Args: Record<string, never>
        Returns: Json
      }
      admin_list_coupons: {
        Args: Record<string, never>
        Returns: Json
      }
      admin_coupon_detail: {
        Args: { p_coupon_id: string }
        Returns: Json
      }
      admin_create_coupon: {
        Args: {
          p_name: string
          p_code: string
          p_discount_type: string
          p_discount_value: number
          p_product_key?: string | null
          p_max_redemptions?: number | null
          p_starts_at?: string | null
          p_ends_at?: string | null
        }
        Returns: Json
      }
      admin_grant_coupon: {
        Args: { p_coupon_id: string; p_email: string }
        Returns: Json
      }
      admin_set_coupon_active: {
        Args: { p_coupon_id: string; p_is_active: boolean }
        Returns: Json
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
