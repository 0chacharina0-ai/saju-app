/*
  운시엘 월간/연간 구독 권한.

  - 카드 PG는 아직 없다. 금액은 서버 상수로만 기록한다.
  - 프론트가 넘긴 가격을 믿지 않는다.
  - 정통사주 28900 저장 로직은 변경하지 않는다.
*/

CREATE TABLE IF NOT EXISTS public.user_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users (id) ON DELETE CASCADE,
  plan text NOT NULL CHECK (plan IN ('monthly', 'annual')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'canceled', 'expired')),
  amount_charged int NOT NULL,
  current_period_start timestamptz NOT NULL DEFAULT now(),
  current_period_end timestamptz NOT NULL,
  theme_credit_remaining int NOT NULL DEFAULT 0 CHECK (theme_credit_remaining >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_subscriptions_user_id ON public.user_subscriptions (user_id);
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_period_end ON public.user_subscriptions (current_period_end);

CREATE TABLE IF NOT EXISTS public.user_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  product_key text NOT NULL,
  title text NOT NULL,
  amount int NOT NULL,
  original_amount int NOT NULL,
  access_source text NOT NULL DEFAULT 'test_checkout',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_user_orders_user_id ON public.user_orders (user_id);
CREATE INDEX IF NOT EXISTS idx_user_orders_created_at ON public.user_orders (created_at DESC);

ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "user_subscriptions_select_own" ON public.user_subscriptions;
CREATE POLICY "user_subscriptions_select_own" ON public.user_subscriptions
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_orders_select_own" ON public.user_orders;
CREATE POLICY "user_orders_select_own" ON public.user_orders
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP TRIGGER IF EXISTS set_user_subscriptions_updated_at ON public.user_subscriptions;
CREATE TRIGGER set_user_subscriptions_updated_at
  BEFORE UPDATE ON public.user_subscriptions
  FOR EACH ROW
  EXECUTE PROCEDURE public.set_updated_at();

CREATE OR REPLACE FUNCTION public.subscription_is_live(p_user uuid)
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_subscriptions s
    WHERE s.user_id = p_user
      AND s.status = 'active'
      AND s.current_period_end > now()
  );
$$;

CREATE OR REPLACE FUNCTION public.activate_subscription(p_plan text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_amount int;
  v_credit int := 0;
  v_end timestamptz;
  v_title text;
  v_key text;
  v_existing public.user_subscriptions%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not authenticated';
  END IF;

  IF p_plan = 'monthly' THEN
    v_amount := 4900;
    v_end := now() + interval '1 month';
    v_title := '운시엘 월간 구독';
    v_key := 'subscription_monthly';
    v_credit := 0;
  ELSIF p_plan = 'annual' THEN
    v_amount := 49000;
    v_end := now() + interval '1 year';
    v_title := '운시엘 연간 구독';
    v_key := 'subscription_annual';
    v_credit := 1;
  ELSE
    RAISE EXCEPTION 'invalid plan';
  END IF;

  SELECT * INTO v_existing
  FROM public.user_subscriptions
  WHERE user_id = v_uid;

  IF FOUND AND v_existing.status = 'active' AND v_existing.current_period_end > now() THEN
    RAISE EXCEPTION 'already subscribed';
  END IF;

  INSERT INTO public.user_subscriptions (
    user_id, plan, status, amount_charged,
    current_period_start, current_period_end, theme_credit_remaining
  ) VALUES (
    v_uid, p_plan, 'active', v_amount, now(), v_end, v_credit
  )
  ON CONFLICT (user_id) DO UPDATE SET
    plan = EXCLUDED.plan,
    status = 'active',
    amount_charged = EXCLUDED.amount_charged,
    current_period_start = now(),
    current_period_end = EXCLUDED.current_period_end,
    theme_credit_remaining = EXCLUDED.theme_credit_remaining,
    updated_at = now();

  INSERT INTO public.user_orders (
    user_id, product_key, title, amount, original_amount, access_source
  ) VALUES (
    v_uid, v_key, v_title, v_amount, v_amount, 'test_checkout'
  );

  RETURN jsonb_build_object(
    'ok', true,
    'plan', p_plan,
    'amount', v_amount,
    'period_end', v_end,
    'theme_credit_remaining', v_credit
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.quote_theme_report()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_list int := 14900;
  v_sub int := (14900 * 85) / 100;
  v_credit int := 0;
  v_live boolean := false;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object(
      'logged_in', false,
      'amount', v_list,
      'original_amount', v_list,
      'use_credit', false,
      'subscriber_discount', false,
      'theme_credit_remaining', 0
    );
  END IF;

  v_live := public.subscription_is_live(v_uid);

  SELECT COALESCE(theme_credit_remaining, 0) INTO v_credit
  FROM public.user_subscriptions
  WHERE user_id = v_uid;

  IF v_live AND COALESCE(v_credit, 0) > 0 THEN
    RETURN jsonb_build_object(
      'logged_in', true,
      'amount', 0,
      'original_amount', v_list,
      'use_credit', true,
      'subscriber_discount', false,
      'theme_credit_remaining', v_credit
    );
  END IF;

  IF v_live THEN
    RETURN jsonb_build_object(
      'logged_in', true,
      'amount', v_sub,
      'original_amount', v_list,
      'use_credit', false,
      'subscriber_discount', true,
      'theme_credit_remaining', COALESCE(v_credit, 0)
    );
  END IF;

  RETURN jsonb_build_object(
    'logged_in', true,
    'amount', v_list,
    'original_amount', v_list,
    'use_credit', false,
    'subscriber_discount', false,
    'theme_credit_remaining', COALESCE(v_credit, 0)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.unlock_theme_report()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_quote jsonb;
  v_amount int;
  v_original int;
  v_use_credit boolean;
  v_title text := '테마 운세 심층 리포트';
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not authenticated';
  END IF;

  v_quote := public.quote_theme_report();
  v_amount := (v_quote->>'amount')::int;
  v_original := (v_quote->>'original_amount')::int;
  v_use_credit := COALESCE((v_quote->>'use_credit')::boolean, false);

  IF v_use_credit THEN
    UPDATE public.user_subscriptions
    SET theme_credit_remaining = theme_credit_remaining - 1,
        updated_at = now()
    WHERE user_id = v_uid
      AND theme_credit_remaining > 0
      AND status = 'active'
      AND current_period_end > now();

    IF NOT FOUND THEN
      RAISE EXCEPTION 'credit unavailable';
    END IF;
  END IF;

  INSERT INTO public.user_orders (
    user_id, product_key, title, amount, original_amount, access_source
  ) VALUES (
    v_uid,
    'theme_report',
    CASE WHEN v_use_credit THEN '테마 운세 심층 리포트 (연간 무료 이용권)'
         WHEN v_amount < v_original THEN '테마 운세 심층 리포트 (구독자 할인)'
         ELSE v_title END,
    v_amount,
    v_original,
    CASE WHEN v_use_credit THEN 'annual_credit' ELSE 'test_checkout' END
  );

  RETURN jsonb_build_object(
    'ok', true,
    'amount', v_amount,
    'original_amount', v_original,
    'use_credit', v_use_credit
  );
END;
$$;

REVOKE ALL ON FUNCTION public.activate_subscription(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.quote_theme_report() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.unlock_theme_report() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.subscription_is_live(uuid) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.activate_subscription(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.quote_theme_report() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.unlock_theme_report() TO authenticated;
GRANT EXECUTE ON FUNCTION public.subscription_is_live(uuid) TO authenticated;
