/*
  UNCIEL 회원 1단계: 계정 프로필과 사용자별 사주 저장

  - profiles: auth.users 와 1:1
  - user_saju_profiles: 로그인한 본인의 기본 사주 입력값만 저장 (계산 JSON 없음)
  - RLS: authenticated 본인만 접근. anon 차단
  - 기존 saju_records / payments 정책은 변경하지 않음
*/

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  display_name text,
  provider text NOT NULL DEFAULT 'email' CHECK (provider IN ('kakao', 'email')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_saju_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users (id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '무명',
  birth_year int NOT NULL,
  birth_month int NOT NULL,
  birth_day int NOT NULL,
  calendar_type text NOT NULL DEFAULT 'solar' CHECK (calendar_type IN ('solar', 'lunar')),
  is_leap_month boolean NOT NULL DEFAULT false,
  birth_hour int NOT NULL DEFAULT -1,
  gender text NOT NULL DEFAULT 'male' CHECK (gender IN ('male', 'female')),
  region text NOT NULL DEFAULT '서울',
  city_offset_min int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_saju_profiles_user_id ON public.user_saju_profiles (user_id);

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE PROCEDURE public.set_updated_at();

DROP TRIGGER IF EXISTS set_user_saju_profiles_updated_at ON public.user_saju_profiles;
CREATE TRIGGER set_user_saju_profiles_updated_at
  BEFORE UPDATE ON public.user_saju_profiles
  FOR EACH ROW
  EXECUTE PROCEDURE public.set_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  provider_name text;
  display text;
BEGIN
  provider_name := coalesce(NEW.raw_app_meta_data->>'provider', 'email');
  IF provider_name IS DISTINCT FROM 'kakao' THEN
    provider_name := 'email';
  END IF;

  display := coalesce(
    NEW.raw_user_meta_data->>'display_name',
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'name',
    split_part(coalesce(NEW.email, ''), '@', 1)
  );

  INSERT INTO public.profiles (id, display_name, provider)
  VALUES (NEW.id, NULLIF(display, ''), provider_name)
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE PROCEDURE public.handle_new_user();

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_saju_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "user_saju_profiles_select_own" ON public.user_saju_profiles;
CREATE POLICY "user_saju_profiles_select_own" ON public.user_saju_profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_saju_profiles_insert_own" ON public.user_saju_profiles;
CREATE POLICY "user_saju_profiles_insert_own" ON public.user_saju_profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_saju_profiles_update_own" ON public.user_saju_profiles;
CREATE POLICY "user_saju_profiles_update_own" ON public.user_saju_profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_saju_profiles_delete_own" ON public.user_saju_profiles;
CREATE POLICY "user_saju_profiles_delete_own" ON public.user_saju_profiles
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);
