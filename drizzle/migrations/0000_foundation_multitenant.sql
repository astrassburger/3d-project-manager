
CREATE TYPE public.org_role AS ENUM ('owner','admin','member');

CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  email text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own profile read" ON public.profiles FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE TRIGGER profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.organizations TO authenticated;
GRANT ALL ON public.organizations TO service_role;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
CREATE TRIGGER organizations_updated BEFORE UPDATE ON public.organizations FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.organization_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role public.org_role NOT NULL DEFAULT 'member',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, user_id)
);
CREATE INDEX organization_members_user_idx ON public.organization_members(user_id);
GRANT SELECT ON public.organization_members TO authenticated;
GRANT ALL ON public.organization_members TO service_role;
ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_org_member(_org uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.organization_members WHERE organization_id = _org AND user_id = auth.uid())
$$;
CREATE OR REPLACE FUNCTION public.has_org_role(_org uuid, _roles public.org_role[]) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.organization_members WHERE organization_id = _org AND user_id = auth.uid() AND role = ANY(_roles))
$$;
REVOKE ALL ON FUNCTION public.is_org_member(uuid) FROM public, anon;
REVOKE ALL ON FUNCTION public.has_org_role(uuid, public.org_role[]) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_org_member(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_org_role(uuid, public.org_role[]) TO authenticated;

CREATE POLICY "members read org" ON public.organizations FOR SELECT TO authenticated USING (public.is_org_member(id));
CREATE POLICY "admins update org" ON public.organizations FOR UPDATE TO authenticated
  USING (public.has_org_role(id, ARRAY['owner','admin']::public.org_role[]))
  WITH CHECK (public.has_org_role(id, ARRAY['owner','admin']::public.org_role[]));
CREATE POLICY "members read memberships" ON public.organization_members FOR SELECT TO authenticated USING (public.is_org_member(organization_id));

CREATE TABLE public.organization_settings (
  organization_id uuid PRIMARY KEY REFERENCES public.organizations(id) ON DELETE CASCADE,
  trade_name text,
  logo_path text,
  email text,
  phone text,
  cnpj text,
  address text,
  currency text NOT NULL DEFAULT 'BRL',
  weight_unit text NOT NULL DEFAULT 'g' CHECK (weight_unit IN ('g','kg')),
  time_unit text NOT NULL DEFAULT 'h:min' CHECK (time_unit IN ('h:min','min')),
  timezone text NOT NULL DEFAULT 'America/Sao_Paulo',
  date_format text NOT NULL DEFAULT 'DD/MM/AAAA',
  energy_rate_kwh numeric(10,4) CHECK (energy_rate_kwh >= 0),
  service_pct numeric(6,2) CHECK (service_pct >= 0),
  profit_margin_pct numeric(6,2) CHECK (profit_margin_pct >= 0),
  loss_pct numeric(6,2) CHECK (loss_pct >= 0),
  maintenance_reserve_pct numeric(6,2) CHECK (maintenance_reserve_pct >= 0),
  depreciation_method text NOT NULL DEFAULT 'linear' CHECK (depreciation_method IN ('linear','hours')),
  depreciation_months integer CHECK (depreciation_months > 0),
  depreciation_hours integer CHECK (depreciation_hours > 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.organization_settings TO authenticated;
GRANT ALL ON public.organization_settings TO service_role;
ALTER TABLE public.organization_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "members read settings" ON public.organization_settings FOR SELECT TO authenticated USING (public.is_org_member(organization_id));
CREATE POLICY "admins update settings" ON public.organization_settings FOR UPDATE TO authenticated
  USING (public.has_org_role(organization_id, ARRAY['owner','admin']::public.org_role[]))
  WITH CHECK (public.has_org_role(organization_id, ARRAY['owner','admin']::public.org_role[]));
CREATE TRIGGER org_settings_updated BEFORE UPDATE ON public.organization_settings FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'), NEW.email)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.create_organization(_name text, _slug text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid := auth.uid(); _org uuid;
BEGIN
  IF _uid IS NULL THEN RAISE EXCEPTION 'not_authenticated'; END IF;
  INSERT INTO public.profiles (id, email)
    SELECT _uid, u.email FROM auth.users u WHERE u.id = _uid
    ON CONFLICT (id) DO NOTHING;
  IF EXISTS (SELECT 1 FROM public.organization_members WHERE user_id = _uid AND role = 'owner') THEN
    RAISE EXCEPTION 'already_owner';
  END IF;
  IF EXISTS (SELECT 1 FROM public.organizations WHERE slug = _slug) THEN
    RAISE EXCEPTION 'slug_taken';
  END IF;
  INSERT INTO public.organizations (name, slug) VALUES (trim(_name), _slug) RETURNING id INTO _org;
  INSERT INTO public.organization_members (organization_id, user_id, role) VALUES (_org, _uid, 'owner');
  INSERT INTO public.organization_settings (organization_id) VALUES (_org);
  RETURN _org;
END $$;
REVOKE ALL ON FUNCTION public.create_organization(text, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.create_organization(text, text) TO authenticated;

CREATE POLICY "members read logos" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'org-logos' AND public.is_org_member(((storage.foldername(name))[1])::uuid));
CREATE POLICY "admins upload logos" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'org-logos' AND public.has_org_role(((storage.foldername(name))[1])::uuid, ARRAY['owner','admin']::public.org_role[]));
CREATE POLICY "admins update logos" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'org-logos' AND public.has_org_role(((storage.foldername(name))[1])::uuid, ARRAY['owner','admin']::public.org_role[]));
CREATE POLICY "admins delete logos" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'org-logos' AND public.has_org_role(((storage.foldername(name))[1])::uuid, ARRAY['owner','admin']::public.org_role[]));
