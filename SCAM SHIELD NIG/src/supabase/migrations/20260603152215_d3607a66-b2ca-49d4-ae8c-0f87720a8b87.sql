
-- Enums
CREATE TYPE public.target_type AS ENUM ('phone', 'account', 'website', 'handle');
CREATE TYPE public.report_status AS ENUM ('pending', 'verified', 'rejected');
CREATE TYPE public.scam_category AS ENUM ('marketplace', 'pos_fraud', 'romance', 'investment', 'impersonation', 'phishing', 'employment', 'other');

-- updated_at helper
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- PROFILES
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL DEFAULT 'Anonymous',
  avatar_url TEXT,
  reputation INTEGER NOT NULL DEFAULT 0,
  reports_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO anon;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- REPORTS
CREATE TABLE public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  target_type public.target_type NOT NULL,
  target_value TEXT NOT NULL,
  target_normalized TEXT NOT NULL,
  category public.scam_category NOT NULL DEFAULT 'other',
  description TEXT NOT NULL CHECK (char_length(description) BETWEEN 10 AND 2000),
  amount_lost NUMERIC(14,2) DEFAULT 0,
  location TEXT,
  status public.report_status NOT NULL DEFAULT 'pending',
  confirmations_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX reports_target_normalized_idx ON public.reports(target_normalized);
CREATE INDEX reports_created_at_idx ON public.reports(created_at DESC);
GRANT SELECT ON public.reports TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reports TO authenticated;
GRANT ALL ON public.reports TO service_role;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Reports are viewable by everyone" ON public.reports FOR SELECT USING (true);
CREATE POLICY "Authenticated users can insert reports" ON public.reports FOR INSERT TO authenticated WITH CHECK (auth.uid() = reporter_id);
CREATE POLICY "Reporter can update own report" ON public.reports FOR UPDATE TO authenticated USING (auth.uid() = reporter_id) WITH CHECK (auth.uid() = reporter_id);
CREATE POLICY "Reporter can delete own report" ON public.reports FOR DELETE TO authenticated USING (auth.uid() = reporter_id);
CREATE TRIGGER trg_reports_updated BEFORE UPDATE ON public.reports FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-normalize target + bump reporter count
CREATE OR REPLACE FUNCTION public.handle_report_insert()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.target_normalized := lower(regexp_replace(NEW.target_value, '[\s\-\(\)\+]', '', 'g'));
  RETURN NEW;
END; $$;
CREATE TRIGGER trg_reports_normalize BEFORE INSERT OR UPDATE OF target_value ON public.reports
  FOR EACH ROW EXECUTE FUNCTION public.handle_report_insert();

CREATE OR REPLACE FUNCTION public.handle_report_count()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.profiles SET reports_count = reports_count + 1 WHERE id = NEW.reporter_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.profiles SET reports_count = GREATEST(reports_count - 1, 0) WHERE id = OLD.reporter_id;
  END IF;
  RETURN NULL;
END; $$;
CREATE TRIGGER trg_reports_count AFTER INSERT OR DELETE ON public.reports
  FOR EACH ROW EXECUTE FUNCTION public.handle_report_count();

-- CONFIRMATIONS
CREATE TABLE public.confirmations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(report_id, user_id)
);
CREATE INDEX confirmations_report_idx ON public.confirmations(report_id);
GRANT SELECT ON public.confirmations TO anon;
GRANT SELECT, INSERT, DELETE ON public.confirmations TO authenticated;
GRANT ALL ON public.confirmations TO service_role;
ALTER TABLE public.confirmations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Confirmations are viewable by everyone" ON public.confirmations FOR SELECT USING (true);
CREATE POLICY "Auth users can confirm" ON public.confirmations FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can remove own confirmation" ON public.confirmations FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Confirmation triggers: update count + reporter reputation, auto-verify at 5+ confirmations
CREATE OR REPLACE FUNCTION public.handle_confirmation()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_reporter UUID;
  v_count INTEGER;
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.reports
      SET confirmations_count = confirmations_count + 1
      WHERE id = NEW.report_id
      RETURNING reporter_id, confirmations_count INTO v_reporter, v_count;
    UPDATE public.profiles SET reputation = reputation + 2 WHERE id = v_reporter;
    IF v_count >= 5 THEN
      UPDATE public.reports SET status = 'verified' WHERE id = NEW.report_id AND status = 'pending';
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.reports
      SET confirmations_count = GREATEST(confirmations_count - 1, 0)
      WHERE id = OLD.report_id
      RETURNING reporter_id INTO v_reporter;
    UPDATE public.profiles SET reputation = GREATEST(reputation - 2, 0) WHERE id = v_reporter;
  END IF;
  RETURN NULL;
END; $$;
CREATE TRIGGER trg_confirmation AFTER INSERT OR DELETE ON public.confirmations
  FOR EACH ROW EXECUTE FUNCTION public.handle_confirmation();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1), 'Anonymous'),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
