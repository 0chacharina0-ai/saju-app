-- ============================================================
-- 운시엘 최초 관리자 지정 (한 번만 실행)
-- ============================================================
-- 사용 방법
-- 1. 아래 변수 v_email 의 따옴표 안을
--    지금 로그인해서 쓰는 이메일 주소로 바꿉니다.
--    예: 'unciel@example.com'
-- 2. Supabase 대시보드 → SQL Editor 에 이 파일 전체를 붙여 넣고 Run 합니다.
-- 3. 새 회원은 만들지 않습니다. auth.users 에 이미 있는 계정만 관리자로 올립니다.
-- 4. 이 SQL은 브라우저 앱이 아니라 대시보드에서만 실행하세요.
-- ============================================================

DO $$
DECLARE
  v_email text := '0chachar@gmail.com';
  v_uid uuid;
BEGIN
  IF v_email IS NULL
     OR btrim(v_email) = ''
     OR v_email = '내_관리자_이메일을_여기에_입력' THEN
    RAISE EXCEPTION 'v_email 값을 지금 로그인에 쓰는 실제 이메일로 바꾼 뒤 다시 실행하세요.';
  END IF;

  IF to_regclass('public.app_admins') IS NULL THEN
    RAISE EXCEPTION 'app_admins 테이블이 없습니다. 먼저 20260912013000_app_admins_and_coupons.sql 마이그레이션을 적용하세요.';
  END IF;

  SELECT u.id
    INTO v_uid
  FROM auth.users u
  WHERE lower(u.email) = lower(btrim(v_email));

  IF v_uid IS NULL THEN
    RAISE EXCEPTION '해당 이메일의 회원이 없습니다. 새 계정을 만들지 말고 이미 로그인에 쓰는 이메일을 확인하세요: %', v_email;
  END IF;

  INSERT INTO public.app_admins (user_id)
  VALUES (v_uid)
  ON CONFLICT (user_id) DO NOTHING;

  RAISE NOTICE '관리자 지정 완료. user_id=% email=%', v_uid, v_email;
END $$;

-- 지정 결과 확인
SELECT
  a.user_id,
  u.email,
  a.created_at
FROM public.app_admins a
JOIN auth.users u ON u.id = a.user_id
ORDER BY a.created_at;
