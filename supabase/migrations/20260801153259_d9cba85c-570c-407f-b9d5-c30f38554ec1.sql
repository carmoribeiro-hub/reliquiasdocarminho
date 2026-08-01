ALTER TABLE public.produtos
  ADD COLUMN IF NOT EXISTS link_mercado_livre text,
  ADD COLUMN IF NOT EXISTS link_shopee text;