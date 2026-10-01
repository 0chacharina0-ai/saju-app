/*
  구독자 테마 추가 구매: 15%가 아니라 2,000원 정액 할인 (14,900 → 12,900)
*/

CREATE OR REPLACE FUNCTION public.quote_theme_report()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_list int := 14900;
  v_sub int := 12900;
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
