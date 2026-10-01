/*
  관리자 권한 + 쿠폰 원장.

  - app_admins: 관리자만 별도 테이블. profiles 컬럼이 아니므로 일반 회원이 자기 권한을 올릴 수 없다.
  - 최초 1명만 claim_first_admin()으로 등록 가능. 이후에는 기존 관리자만 grant_app_admin 가능.
  - 회원/주문/구독 조회는 SECURITY DEFINER RPC가 is_app_admin()을 통과한 뒤에만 동작한다.
  - 기존 activate_subscription / unlock_theme_report / 본인 RLS는 변경하지 않는다.
*/

CREATE TABLE IF NOT EXISTS public.app_admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.app_admins ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_app_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.app_admins a
    WHERE a.user_id = auth.uid()
  );
$$;

DROP POLICY IF EXISTS "app_admins_select_admin" ON public.app_admins;
CREATE POLICY "app_admins_select_admin" ON public.app_admins
  FOR SELECT TO authenticated
  USING (public.is_app_admin());

CREATE OR REPLACE FUNCTION public.require_app_admin()
RETURNS void
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not authenticated';
  END IF;
  IF NOT public.is_app_admin() THEN
    RAISE EXCEPTION 'not admin';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_session()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_count int;
BEGIN
  SELECT count(*) INTO v_count FROM public.app_admins;
  RETURN jsonb_build_object(
    'logged_in', v_uid IS NOT NULL,
    'user_id', v_uid,
    'is_admin', public.is_app_admin(),
    'can_claim_first', v_uid IS NOT NULL AND v_count = 0
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.claim_first_admin()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_count int;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not authenticated';
  END IF;

  PERFORM pg_advisory_xact_lock(87236401);

  SELECT count(*) INTO v_count FROM public.app_admins;
  IF v_count > 0 THEN
    RAISE EXCEPTION 'admin already exists';
  END IF;

  INSERT INTO public.app_admins (user_id) VALUES (v_uid);
  RETURN jsonb_build_object('ok', true, 'user_id', v_uid);
END;
$$;

CREATE OR REPLACE FUNCTION public.grant_app_admin(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.require_app_admin();
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'invalid user';
  END IF;
  INSERT INTO public.app_admins (user_id)
  VALUES (p_user_id)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN jsonb_build_object('ok', true, 'user_id', p_user_id);
END;
$$;

-- 기존 주문에 쿠폰/상태 컬럼만 추가. INSERT 구문은 기본값으로 유지된다.
ALTER TABLE public.user_orders
  ADD COLUMN IF NOT EXISTS coupon_id uuid,
  ADD COLUMN IF NOT EXISTS coupon_code text,
  ADD COLUMN IF NOT EXISTS discount_amount int NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'completed',
  ADD COLUMN IF NOT EXISTS refunded_at timestamptz;

ALTER TABLE public.user_orders
  DROP CONSTRAINT IF EXISTS user_orders_status_check;
ALTER TABLE public.user_orders
  ADD CONSTRAINT user_orders_status_check
  CHECK (status IN ('pending', 'completed', 'failed', 'refunded'));

CREATE TABLE IF NOT EXISTS public.coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text NOT NULL,
  discount_type text NOT NULL CHECK (discount_type IN ('amount', 'percent')),
  discount_value int NOT NULL CHECK (discount_value > 0),
  product_key text,
  max_redemptions int CHECK (max_redemptions IS NULL OR max_redemptions >= 0),
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS coupons_code_lower_key ON public.coupons (lower(code));

DROP TRIGGER IF EXISTS set_coupons_updated_at ON public.coupons;
CREATE TRIGGER set_coupons_updated_at
  BEFORE UPDATE ON public.coupons
  FOR EACH ROW
  EXECUTE PROCEDURE public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.coupon_grants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id uuid NOT NULL REFERENCES public.coupons (id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  granted_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (coupon_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_coupon_grants_user_id ON public.coupon_grants (user_id);
CREATE INDEX IF NOT EXISTS idx_coupon_grants_coupon_id ON public.coupon_grants (coupon_id);

CREATE TABLE IF NOT EXISTS public.coupon_redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id uuid NOT NULL REFERENCES public.coupons (id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  order_id uuid REFERENCES public.user_orders (id) ON DELETE SET NULL,
  redeemed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (coupon_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_coupon_redemptions_user_id ON public.coupon_redemptions (user_id);
CREATE INDEX IF NOT EXISTS idx_coupon_redemptions_coupon_id ON public.coupon_redemptions (coupon_id);

ALTER TABLE public.user_orders
  DROP CONSTRAINT IF EXISTS user_orders_coupon_id_fkey;
ALTER TABLE public.user_orders
  ADD CONSTRAINT user_orders_coupon_id_fkey
  FOREIGN KEY (coupon_id) REFERENCES public.coupons (id) ON DELETE SET NULL;

ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupon_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupon_redemptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "coupons_select_admin_or_granted" ON public.coupons;
CREATE POLICY "coupons_select_admin_or_granted" ON public.coupons
  FOR SELECT TO authenticated
  USING (
    public.is_app_admin()
    OR EXISTS (
      SELECT 1 FROM public.coupon_grants g
      WHERE g.coupon_id = coupons.id AND g.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "coupon_grants_select_own_or_admin" ON public.coupon_grants;
CREATE POLICY "coupon_grants_select_own_or_admin" ON public.coupon_grants
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.is_app_admin());

DROP POLICY IF EXISTS "coupon_redemptions_select_own_or_admin" ON public.coupon_redemptions;
CREATE POLICY "coupon_redemptions_select_own_or_admin" ON public.coupon_redemptions
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.is_app_admin());

DROP POLICY IF EXISTS "profiles_select_admin" ON public.profiles;
CREATE POLICY "profiles_select_admin" ON public.profiles
  FOR SELECT TO authenticated
  USING (public.is_app_admin());

DROP POLICY IF EXISTS "user_saju_profiles_select_admin" ON public.user_saju_profiles;
CREATE POLICY "user_saju_profiles_select_admin" ON public.user_saju_profiles
  FOR SELECT TO authenticated
  USING (public.is_app_admin());

DROP POLICY IF EXISTS "user_subscriptions_select_admin" ON public.user_subscriptions;
CREATE POLICY "user_subscriptions_select_admin" ON public.user_subscriptions
  FOR SELECT TO authenticated
  USING (public.is_app_admin());

DROP POLICY IF EXISTS "user_orders_select_admin" ON public.user_orders;
CREATE POLICY "user_orders_select_admin" ON public.user_orders
  FOR SELECT TO authenticated
  USING (public.is_app_admin());

CREATE OR REPLACE FUNCTION public.admin_overview()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_members int;
  v_live_subs int;
  v_orders int;
  v_revenue int;
  v_test_orders int;
  v_coupons int;
BEGIN
  PERFORM public.require_app_admin();

  SELECT count(*) INTO v_members FROM public.profiles;
  SELECT count(*) INTO v_live_subs
  FROM public.user_subscriptions
  WHERE status = 'active' AND current_period_end > now();
  SELECT count(*), COALESCE(sum(amount), 0) INTO v_orders, v_revenue
  FROM public.user_orders
  WHERE status IS DISTINCT FROM 'failed';
  SELECT count(*) INTO v_test_orders
  FROM public.user_orders
  WHERE access_source = 'test_checkout';
  SELECT count(*) INTO v_coupons FROM public.coupons;

  RETURN jsonb_build_object(
    'member_count', v_members,
    'live_subscription_count', v_live_subs,
    'order_count', v_orders,
    'revenue_amount', v_revenue,
    'test_order_count', v_test_orders,
    'coupon_count', v_coupons
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_list_members()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.require_app_admin();
  RETURN COALESCE((
    SELECT jsonb_agg(row_to_json(t)::jsonb ORDER BY t.created_at DESC)
    FROM (
      SELECT
        p.id,
        p.display_name,
        u.email,
        p.created_at,
        s.name AS saju_name,
        s.birth_year,
        s.birth_month,
        s.birth_day,
        s.calendar_type,
        s.is_leap_month,
        s.birth_hour,
        s.birth_minute,
        s.gender,
        s.region,
        sub.plan AS subscription_plan,
        sub.status AS subscription_status,
        sub.current_period_end,
        public.subscription_is_live(p.id) AS subscription_live,
        (
          SELECT jsonb_build_object(
            'id', o.id,
            'title', o.title,
            'amount', o.amount,
            'created_at', o.created_at
          )
          FROM public.user_orders o
          WHERE o.user_id = p.id
          ORDER BY o.created_at DESC
          LIMIT 1
        ) AS last_order,
        (
          SELECT count(*)::int FROM public.coupon_grants g WHERE g.user_id = p.id
        ) AS coupon_grant_count,
        (
          SELECT count(*)::int FROM public.coupon_redemptions r WHERE r.user_id = p.id
        ) AS coupon_used_count
      FROM public.profiles p
      JOIN auth.users u ON u.id = p.id
      LEFT JOIN public.user_saju_profiles s ON s.user_id = p.id
      LEFT JOIN public.user_subscriptions sub ON sub.user_id = p.id
    ) t
  ), '[]'::jsonb);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_member_detail(p_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_member jsonb;
BEGIN
  PERFORM public.require_app_admin();
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'invalid user';
  END IF;

  SELECT jsonb_build_object(
    'id', p.id,
    'display_name', p.display_name,
    'email', u.email,
    'provider', p.provider,
    'created_at', p.created_at,
    'saju', CASE WHEN s.id IS NULL THEN NULL ELSE jsonb_build_object(
      'name', s.name,
      'birth_year', s.birth_year,
      'birth_month', s.birth_month,
      'birth_day', s.birth_day,
      'calendar_type', s.calendar_type,
      'is_leap_month', s.is_leap_month,
      'birth_hour', s.birth_hour,
      'birth_minute', s.birth_minute,
      'time_branch', s.time_branch,
      'gender', s.gender,
      'region', s.region
    ) END,
    'subscription', CASE WHEN sub.id IS NULL THEN NULL ELSE jsonb_build_object(
      'id', sub.id,
      'plan', sub.plan,
      'status', sub.status,
      'live', public.subscription_is_live(p.id),
      'amount_charged', sub.amount_charged,
      'current_period_start', sub.current_period_start,
      'current_period_end', sub.current_period_end,
      'theme_credit_remaining', sub.theme_credit_remaining,
      'theme_credit_used', sub.plan = 'annual' AND COALESCE(sub.theme_credit_remaining, 0) = 0
    ) END,
    'orders', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', o.id,
        'product_key', o.product_key,
        'title', o.title,
        'amount', o.amount,
        'original_amount', o.original_amount,
        'discount_amount', COALESCE(o.discount_amount, GREATEST(o.original_amount - o.amount, 0)),
        'status', o.status,
        'refunded_at', o.refunded_at,
        'access_source', o.access_source,
        'coupon_id', o.coupon_id,
        'coupon_code', o.coupon_code,
        'created_at', o.created_at
      ) ORDER BY o.created_at DESC)
      FROM public.user_orders o
      WHERE o.user_id = p.id
    ), '[]'::jsonb),
    'coupon_grants', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'id', g.id,
        'coupon_id', c.id,
        'name', c.name,
        'code', c.code,
        'granted_at', g.granted_at,
        'is_active', c.is_active,
        'starts_at', c.starts_at,
        'ends_at', c.ends_at,
        'expired', (c.ends_at IS NOT NULL AND c.ends_at < now()),
        'used', EXISTS (
          SELECT 1 FROM public.coupon_redemptions r
          WHERE r.coupon_id = c.id AND r.user_id = p.id
        ),
        'order_id', (
          SELECT r.order_id FROM public.coupon_redemptions r
          WHERE r.coupon_id = c.id AND r.user_id = p.id
          LIMIT 1
        )
      ) ORDER BY g.granted_at DESC)
      FROM public.coupon_grants g
      JOIN public.coupons c ON c.id = g.coupon_id
      WHERE g.user_id = p.id
    ), '[]'::jsonb)
  )
  INTO v_member
  FROM public.profiles p
  JOIN auth.users u ON u.id = p.id
  LEFT JOIN public.user_saju_profiles s ON s.user_id = p.id
  LEFT JOIN public.user_subscriptions sub ON sub.user_id = p.id
  WHERE p.id = p_user_id;

  IF v_member IS NULL THEN
    RAISE EXCEPTION 'member not found';
  END IF;

  RETURN v_member;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_list_subscriptions()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.require_app_admin();
  RETURN COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
      'id', sub.id,
      'user_id', sub.user_id,
      'email', u.email,
      'display_name', p.display_name,
      'plan', sub.plan,
      'status', sub.status,
      'live', public.subscription_is_live(sub.user_id),
      'amount_charged', sub.amount_charged,
      'current_period_start', sub.current_period_start,
      'current_period_end', sub.current_period_end,
      'theme_credit_remaining', sub.theme_credit_remaining,
      'theme_credit_used', sub.plan = 'annual' AND COALESCE(sub.theme_credit_remaining, 0) = 0,
      'orders', COALESCE((
        SELECT jsonb_agg(jsonb_build_object(
          'id', o.id,
          'product_key', o.product_key,
          'title', o.title,
          'amount', o.amount,
          'created_at', o.created_at
        ) ORDER BY o.created_at DESC)
        FROM public.user_orders o
        WHERE o.user_id = sub.user_id
          AND o.product_key IN ('subscription_monthly', 'subscription_annual')
      ), '[]'::jsonb)
    ) ORDER BY sub.created_at DESC)
    FROM public.user_subscriptions sub
    JOIN auth.users u ON u.id = sub.user_id
    LEFT JOIN public.profiles p ON p.id = sub.user_id
  ), '[]'::jsonb);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_list_orders()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.require_app_admin();
  RETURN COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
      'id', o.id,
      'user_id', o.user_id,
      'email', u.email,
      'display_name', p.display_name,
      'product_key', o.product_key,
      'title', o.title,
      'amount', o.amount,
      'original_amount', o.original_amount,
      'discount_amount', COALESCE(o.discount_amount, GREATEST(o.original_amount - o.amount, 0)),
      'status', o.status,
      'refunded_at', o.refunded_at,
      'access_source', o.access_source,
      'is_test', o.access_source IN ('test_checkout', 'annual_credit'),
      'coupon_id', o.coupon_id,
      'coupon_code', o.coupon_code,
      'coupon_applied', (o.coupon_id IS NOT NULL OR COALESCE(o.coupon_code, '') <> ''),
      'created_at', o.created_at
    ) ORDER BY o.created_at DESC)
    FROM public.user_orders o
    JOIN auth.users u ON u.id = o.user_id
    LEFT JOIN public.profiles p ON p.id = o.user_id
  ), '[]'::jsonb);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_list_coupons()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.require_app_admin();
  RETURN COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
      'id', c.id,
      'name', c.name,
      'code', c.code,
      'discount_type', c.discount_type,
      'discount_value', c.discount_value,
      'product_key', c.product_key,
      'max_redemptions', c.max_redemptions,
      'issued_count', (SELECT count(*)::int FROM public.coupon_grants g WHERE g.coupon_id = c.id),
      'used_count', (SELECT count(*)::int FROM public.coupon_redemptions r WHERE r.coupon_id = c.id),
      'remaining_count', CASE
        WHEN c.max_redemptions IS NULL THEN NULL
        ELSE GREATEST(c.max_redemptions - (SELECT count(*)::int FROM public.coupon_redemptions r WHERE r.coupon_id = c.id), 0)
      END,
      'starts_at', c.starts_at,
      'ends_at', c.ends_at,
      'is_active', c.is_active,
      'expired', (c.ends_at IS NOT NULL AND c.ends_at < now()),
      'created_at', c.created_at
    ) ORDER BY c.created_at DESC)
    FROM public.coupons c
  ), '[]'::jsonb);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_coupon_detail(p_coupon_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.coupons%ROWTYPE;
  v_used int;
BEGIN
  PERFORM public.require_app_admin();

  SELECT * INTO v_row FROM public.coupons WHERE id = p_coupon_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'coupon not found';
  END IF;

  SELECT count(*)::int INTO v_used FROM public.coupon_redemptions WHERE coupon_id = p_coupon_id;

  RETURN jsonb_build_object(
    'id', v_row.id,
    'name', v_row.name,
    'code', v_row.code,
    'discount_type', v_row.discount_type,
    'discount_value', v_row.discount_value,
    'product_key', v_row.product_key,
    'max_redemptions', v_row.max_redemptions,
    'issued_count', (SELECT count(*)::int FROM public.coupon_grants WHERE coupon_id = p_coupon_id),
    'used_count', v_used,
    'remaining_count', CASE
      WHEN v_row.max_redemptions IS NULL THEN NULL
      ELSE GREATEST(v_row.max_redemptions - v_used, 0)
    END,
    'starts_at', v_row.starts_at,
    'ends_at', v_row.ends_at,
    'is_active', v_row.is_active,
    'expired', (v_row.ends_at IS NOT NULL AND v_row.ends_at < now()),
    'grants', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'user_id', g.user_id,
        'email', u.email,
        'display_name', p.display_name,
        'granted_at', g.granted_at,
        'issued', true,
        'used', r.id IS NOT NULL,
        'applied_on_order', r.order_id IS NOT NULL,
        'order_id', r.order_id,
        'redeemed_at', r.redeemed_at,
        'duplicate_use', false,
        'expired', (v_row.ends_at IS NOT NULL AND v_row.ends_at < now())
      ) ORDER BY g.granted_at DESC)
      FROM public.coupon_grants g
      JOIN auth.users u ON u.id = g.user_id
      LEFT JOIN public.profiles p ON p.id = g.user_id
      LEFT JOIN public.coupon_redemptions r
        ON r.coupon_id = g.coupon_id AND r.user_id = g.user_id
      WHERE g.coupon_id = p_coupon_id
    ), '[]'::jsonb)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_create_coupon(
  p_name text,
  p_code text,
  p_discount_type text,
  p_discount_value int,
  p_product_key text DEFAULT NULL,
  p_max_redemptions int DEFAULT NULL,
  p_starts_at timestamptz DEFAULT NULL,
  p_ends_at timestamptz DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
  v_code text;
BEGIN
  PERFORM public.require_app_admin();
  v_code := upper(trim(p_code));
  IF v_code = '' OR trim(p_name) = '' THEN
    RAISE EXCEPTION 'invalid coupon';
  END IF;
  IF p_discount_type NOT IN ('amount', 'percent') THEN
    RAISE EXCEPTION 'invalid discount type';
  END IF;
  IF p_discount_type = 'percent' AND (p_discount_value < 1 OR p_discount_value > 100) THEN
    RAISE EXCEPTION 'invalid percent';
  END IF;

  INSERT INTO public.coupons (
    name, code, discount_type, discount_value, product_key, max_redemptions, starts_at, ends_at
  ) VALUES (
    trim(p_name),
    v_code,
    p_discount_type,
    p_discount_value,
    NULLIF(trim(p_product_key), ''),
    p_max_redemptions,
    p_starts_at,
    p_ends_at
  )
  RETURNING id INTO v_id;

  RETURN jsonb_build_object('ok', true, 'id', v_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_grant_coupon(p_coupon_id uuid, p_email text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user uuid;
  v_coupon public.coupons%ROWTYPE;
BEGIN
  PERFORM public.require_app_admin();

  SELECT * INTO v_coupon FROM public.coupons WHERE id = p_coupon_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'coupon not found';
  END IF;
  IF NOT v_coupon.is_active THEN
    RAISE EXCEPTION 'coupon inactive';
  END IF;
  IF v_coupon.ends_at IS NOT NULL AND v_coupon.ends_at < now() THEN
    RAISE EXCEPTION 'coupon expired';
  END IF;

  SELECT id INTO v_user
  FROM auth.users
  WHERE lower(email) = lower(trim(p_email));

  IF v_user IS NULL THEN
    RAISE EXCEPTION 'member not found';
  END IF;

  INSERT INTO public.coupon_grants (coupon_id, user_id)
  VALUES (p_coupon_id, v_user)
  ON CONFLICT (coupon_id, user_id) DO NOTHING;

  RETURN jsonb_build_object('ok', true, 'user_id', v_user);
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_set_coupon_active(p_coupon_id uuid, p_is_active boolean)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.require_app_admin();
  UPDATE public.coupons
  SET is_active = p_is_active
  WHERE id = p_coupon_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'coupon not found';
  END IF;
  RETURN jsonb_build_object('ok', true, 'is_active', p_is_active);
END;
$$;

REVOKE ALL ON FUNCTION public.is_app_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.require_app_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_session() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.claim_first_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.grant_app_admin(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_overview() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_list_members() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_member_detail(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_list_subscriptions() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_list_orders() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_list_coupons() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_coupon_detail(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_create_coupon(text, text, text, int, text, int, timestamptz, timestamptz) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_grant_coupon(uuid, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.admin_set_coupon_active(uuid, boolean) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.is_app_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_session() TO authenticated;
GRANT EXECUTE ON FUNCTION public.claim_first_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.grant_app_admin(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_overview() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_list_members() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_member_detail(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_list_subscriptions() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_list_orders() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_list_coupons() TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_coupon_detail(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_create_coupon(text, text, text, int, text, int, timestamptz, timestamptz) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_grant_coupon(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_coupon_active(uuid, boolean) TO authenticated;

-- require_app_admin은 내부용. 직접 호출은 막지 않아도 결과는 void이며 권한 없는 사용자는 예외만 본다.
GRANT EXECUTE ON FUNCTION public.require_app_admin() TO authenticated;
