import { createClient } from '@/lib/supabase/client'
import type { ProfileRow, UserSajuProfileRow } from '@/lib/database.types'
import {
  toSavedSajuInput,
  toUserSajuProfilePayload,
  type SavedSajuInput,
} from '@/lib/user-saju-profile'

async function getSessionUser() {
  const supabase = createClient()
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) return { supabase, user: null }
  return { supabase, user: data.user }
}

export async function fetchOwnProfile(): Promise<ProfileRow | null> {
  const { supabase, user } = await getSessionUser()
  if (!user) return null
  const { data, error } = await supabase.from('profiles').select('*').maybeSingle()
  if (error) throw error
  return data
}

export async function fetchOwnSajuProfile(): Promise<SavedSajuInput | null> {
  const { supabase, user } = await getSessionUser()
  if (!user) return null
  const { data, error } = await supabase.from('user_saju_profiles').select('*').maybeSingle()
  if (error) throw error
  return data ? toSavedSajuInput(data as UserSajuProfileRow) : null
}

export async function saveOwnSajuProfile(input: SavedSajuInput): Promise<SavedSajuInput> {
  const { supabase, user } = await getSessionUser()
  if (!user) {
    throw new Error('로그인이 필요합니다.')
  }

  const payload = toUserSajuProfilePayload(input)
  const { data: existing, error: existingError } = await supabase
    .from('user_saju_profiles')
    .select('id')
    .maybeSingle()

  if (existingError) throw existingError

  if (existing?.id) {
    const { data, error } = await supabase
      .from('user_saju_profiles')
      .update(payload)
      .eq('id', existing.id)
      .select()
      .single()
    if (error) throw error
    return toSavedSajuInput(data as UserSajuProfileRow)
  }

  const { data, error } = await supabase
    .from('user_saju_profiles')
    .insert({ user_id: user.id, ...payload })
    .select()
    .single()
  if (error) throw error
  return toSavedSajuInput(data as UserSajuProfileRow)
}

export async function saveOwnSubscriptionFocus(
  interests: string[],
  situation: string | null,
): Promise<void> {
  const { supabase, user } = await getSessionUser()
  if (!user) {
    throw new Error('로그인이 필요합니다.')
  }
  const { error } = await supabase
    .from('profiles')
    .update({
      subscription_interests: interests,
      life_situation: situation,
    })
    .eq('id', user.id)
  if (error) throw error
}
