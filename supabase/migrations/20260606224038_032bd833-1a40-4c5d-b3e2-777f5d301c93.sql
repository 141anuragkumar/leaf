
-- Admin access to orders for OrdersPage
CREATE POLICY "Admins can view all orders" ON public.orders FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update orders" ON public.orders FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can view all order items" ON public.order_items FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Products table (DB-backed for CRUD)
CREATE TABLE public.products_db (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  price numeric NOT NULL DEFAULT 0,
  original_price numeric,
  category text NOT NULL DEFAULT 'general',
  image_url text,
  in_stock boolean NOT NULL DEFAULT true,
  stock_quantity integer NOT NULL DEFAULT 0,
  badge text,
  rating numeric DEFAULT 0,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.products_db TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products_db TO authenticated;
GRANT ALL ON public.products_db TO service_role;
ALTER TABLE public.products_db ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view products" ON public.products_db FOR SELECT USING (true);
CREATE POLICY "Admins can insert products" ON public.products_db FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update products" ON public.products_db FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete products" ON public.products_db FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));
CREATE TRIGGER update_products_db_updated_at BEFORE UPDATE ON public.products_db FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Settings (singleton)
CREATE TABLE public.site_settings (
  id integer PRIMARY KEY DEFAULT 1,
  site_name text NOT NULL DEFAULT 'NovaTech',
  logo_url text,
  contact_email text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT site_settings_singleton CHECK (id = 1)
);
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT INSERT, UPDATE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view settings" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "Admins can insert settings" ON public.site_settings FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update settings" ON public.site_settings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));
CREATE TRIGGER update_site_settings_updated_at BEFORE UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
INSERT INTO public.site_settings (id, site_name) VALUES (1, 'NovaTech') ON CONFLICT (id) DO NOTHING;

-- Storage: allow admin uploads to banners bucket under products/ prefix (already allowed for banners themselves)
-- The existing admin INSERT/UPDATE/DELETE policies on storage.objects for banners bucket should already cover this.
