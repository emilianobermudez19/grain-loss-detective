ALTER TABLE public.diagnosticos
  ADD COLUMN IF NOT EXISTS usa_ia TEXT,
  ADD COLUMN IF NOT EXISTS proceso_dolor TEXT;