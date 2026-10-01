/*
  구독 월간 리포트용 관심사·현재 상황.
  결제/구독 권한 테이블은 변경하지 않는다.
*/

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS subscription_interests text[] NOT NULL DEFAULT '{}';

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS life_situation text;

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_life_situation_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_life_situation_check
  CHECK (
    life_situation IS NULL
    OR life_situation IN ('student', 'job_seeking', 'employee', 'freelancer', 'business', 'other')
  );
