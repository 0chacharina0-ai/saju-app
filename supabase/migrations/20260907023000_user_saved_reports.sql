/*
  마이페이지에 저장하는 유료 사주 리포트.

  - 기존 saju_records / payments 는 그대로 둔다. (관리자 목업 스키마)
  - 결제 PG 검증은 아직 없으므로 listed_amount 는 상품 표시가일 뿐
    프론트에서 넘긴 금액을 신뢰하지 않고 서버 상수 28900을 쓴다.
  - 비회원은 claim_token 으로 행을 만들고 가입 후 user_id 를 붙인다.
*/

CREATE TABLE IF NOT EXISTS public.user_saved_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  claim_token text NOT NULL UNIQUE,
  product_key text NOT NULL DEFAULT 'saju_full',
  title text NOT NULL,
  form_values jsonb NOT NULL,
  additional_answers jsonb NOT NULL,
  saju_result jsonb NOT NULL,
  listed_amount int NOT NULL DEFAULT 28900,
  access_source text NOT NULL DEFAULT 'paid_flow',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_saved_reports_user_id ON public.user_saved_reports (user_id);
CREATE INDEX IF NOT EXISTS idx_user_saved_reports_created_at ON public.user_saved_reports (created_at DESC);

ALTER TABLE public.user_saved_reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "user_saved_reports_select_own" ON public.user_saved_reports;
CREATE POLICY "user_saved_reports_select_own" ON public.user_saved_reports
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP TRIGGER IF EXISTS set_user_saved_reports_updated_at ON public.user_saved_reports;
CREATE TRIGGER set_user_saved_reports_updated_at
  BEFORE UPDATE ON public.user_saved_reports
  FOR EACH ROW
  EXECUTE PROCEDURE public.set_updated_at();

CREATE OR REPLACE FUNCTION public.save_saju_report(
  p_claim_token text,
  p_title text,
  p_form_values jsonb,
  p_additional jsonb,
  p_saju_result jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_id uuid;
  v_owner uuid;
  v_amount int := 28900;
BEGIN
  IF p_claim_token IS NULL OR length(trim(p_claim_token)) < 16 THEN
    RAISE EXCEPTION 'invalid claim token';
  END IF;

  SELECT id, user_id INTO v_id, v_owner
  FROM public.user_saved_reports
  WHERE claim_token = p_claim_token;

  IF v_id IS NOT NULL THEN
    IF v_owner IS NOT NULL AND (v_uid IS NULL OR v_owner IS DISTINCT FROM v_uid) THEN
      RAISE EXCEPTION 'report already claimed';
    END IF;

    UPDATE public.user_saved_reports SET
      user_id = COALESCE(v_owner, v_uid),
      title = p_title,
      form_values = p_form_values,
      additional_answers = p_additional,
      saju_result = p_saju_result,
      listed_amount = v_amount,
      updated_at = now()
    WHERE id = v_id;

    RETURN v_id;
  END IF;

  INSERT INTO public.user_saved_reports (
    user_id,
    claim_token,
    title,
    form_values,
    additional_answers,
    saju_result,
    listed_amount,
    access_source
  ) VALUES (
    v_uid,
    p_claim_token,
    p_title,
    p_form_values,
    p_additional,
    p_saju_result,
    v_amount,
    'paid_flow'
  )
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.claim_saved_reports(p_tokens text[])
RETURNS int
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_count int := 0;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not authenticated';
  END IF;

  UPDATE public.user_saved_reports
  SET user_id = v_uid, updated_at = now()
  WHERE user_id IS NULL
    AND claim_token = ANY (p_tokens);

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.save_saju_report(text, text, jsonb, jsonb, jsonb) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.claim_saved_reports(text[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.save_saju_report(text, text, jsonb, jsonb, jsonb) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_saved_reports(text[]) TO authenticated;
