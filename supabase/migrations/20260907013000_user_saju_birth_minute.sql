/*
  출생시간은 시계 시각(시·분)과 시진(자시~해시)을 분리해서 저장한다.

  - birth_hour: 실제 시 (0~23). 모르면 -1 (기존과 동일)
  - birth_minute: 실제 분 (0~59). 모르면 0. 기존 행은 0으로 채움
  - time_branch: 시진 이름. 모르면 NULL

  23:49 는 birth_hour=23, birth_minute=49, time_branch='자시'
  00:00 은 birth_hour=0, birth_minute=0, time_branch='자시'
  모름은 birth_hour=-1, birth_minute=0, time_branch=NULL
*/

ALTER TABLE public.user_saju_profiles
  ADD COLUMN IF NOT EXISTS birth_minute int NOT NULL DEFAULT 0;

ALTER TABLE public.user_saju_profiles
  ADD COLUMN IF NOT EXISTS time_branch text;

ALTER TABLE public.user_saju_profiles
  DROP CONSTRAINT IF EXISTS user_saju_profiles_birth_minute_check;

ALTER TABLE public.user_saju_profiles
  ADD CONSTRAINT user_saju_profiles_birth_minute_check
  CHECK (birth_minute >= 0 AND birth_minute <= 59);

ALTER TABLE public.user_saju_profiles
  DROP CONSTRAINT IF EXISTS user_saju_profiles_time_branch_check;

ALTER TABLE public.user_saju_profiles
  ADD CONSTRAINT user_saju_profiles_time_branch_check
  CHECK (
    time_branch IS NULL
    OR time_branch IN (
      '자시', '축시', '인시', '묘시', '진시', '사시',
      '오시', '미시', '신시', '유시', '술시', '해시'
    )
  );
