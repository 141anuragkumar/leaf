
-- 1. Coupons: lock down and expose via a safe RPC
DROP POLICY IF EXISTS "Anyone can view active coupons" ON public.coupons;

CREATE OR REPLACE FUNCTION public.validate_coupon(_code text, _order_total numeric)
RETURNS TABLE(id uuid, code text, discount_type text, discount_value numeric, max_discount numeric, discount_amount numeric)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  c public.coupons%ROWTYPE;
  amt numeric;
BEGIN
  SELECT * INTO c FROM public.coupons
  WHERE public.coupons.code = upper(_code) AND public.coupons.is_active = true;
  IF NOT FOUND THEN RAISE EXCEPTION 'Invalid coupon code'; END IF;
  IF c.valid_until IS NOT NULL AND c.valid_until < now() THEN RAISE EXCEPTION 'Coupon has expired'; END IF;
  IF c.valid_from IS NOT NULL AND c.valid_from > now() THEN RAISE EXCEPTION 'Coupon is not yet active'; END IF;
  IF c.usage_limit IS NOT NULL AND c.used_count >= c.usage_limit THEN RAISE EXCEPTION 'Coupon usage limit reached'; END IF;
  IF _order_total < c.min_order_amount THEN RAISE EXCEPTION 'Minimum order % required', c.min_order_amount; END IF;

  IF c.discount_type = 'percentage' THEN
    amt := (_order_total * c.discount_value) / 100;
    IF c.max_discount IS NOT NULL AND amt > c.max_discount THEN amt := c.max_discount; END IF;
  ELSE
    amt := c.discount_value;
  END IF;
  amt := LEAST(amt, _order_total);

  RETURN QUERY SELECT c.id, c.code, c.discount_type, c.discount_value, c.max_discount, amt;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.validate_coupon(text, numeric) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.validate_coupon(text, numeric) TO authenticated, anon;

-- 2. Reviews: hide user_id from anon callers via column grants
REVOKE SELECT ON public.reviews FROM anon;
GRANT SELECT (id, product_id, reviewer_name, rating, comment, created_at, updated_at) ON public.reviews TO anon;

-- 3. user_roles: defensive trigger against self role escalation
CREATE OR REPLACE FUNCTION public.prevent_self_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL
     AND NEW.user_id = auth.uid()
     AND NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Users cannot assign roles to themselves';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS prevent_self_role_escalation_trg ON public.user_roles;
CREATE TRIGGER prevent_self_role_escalation_trg
BEFORE INSERT OR UPDATE ON public.user_roles
FOR EACH ROW EXECUTE FUNCTION public.prevent_self_role_escalation();

-- 4. Storage: drop broad listing policy on banners (public URLs still work)
DROP POLICY IF EXISTS "Banner images are publicly accessible" ON storage.objects;
