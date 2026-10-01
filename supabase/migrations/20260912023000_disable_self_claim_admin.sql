/*
  회원이 앱에서 스스로 최초 관리자가 되는 경로를 막는다.
  최초 관리자는 SQL Editor에서 designate_first_admin.sql 로만 지정한다.
*/

CREATE OR REPLACE FUNCTION public.admin_session()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  RETURN jsonb_build_object(
    'logged_in', v_uid IS NOT NULL,
    'user_id', v_uid,
    'is_admin', public.is_app_admin(),
    'can_claim_first', false
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.claim_first_admin()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RAISE EXCEPTION 'first admin must be designated in SQL Editor';
END;
$$;

REVOKE ALL ON FUNCTION public.claim_first_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.claim_first_admin() FROM anon;
REVOKE ALL ON FUNCTION public.claim_first_admin() FROM authenticated;
