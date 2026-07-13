-- Supabase / PostgreSQL schema for CM Smart

create extension if not exists "pgcrypto";

create table categories (
  id serial primary key,
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now(),
  active boolean not null default true
);

create table products (
  id serial primary key,
  slug text not null unique,
  name text not null,
  category_id integer not null references categories(id) on delete restrict,
  price numeric(10,2) not null default 0,
  description text not null,
  images text[] not null default array[]::text[],
  stock integer not null default 0,
  featured boolean not null default false,
  active boolean not null default true,
  is_on_promotion boolean not null default false,
  promotion_price numeric(10,2),
  promotion_starts_at timestamptz,
  promotion_ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  phone text,
  cpf text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table admins (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  password_hash text not null,
  totp_secret text not null,
  created_at timestamptz not null default now()
);

create table orders (
  id serial primary key,
  customer_id uuid references customers(id) on delete set null,
  customer_name text,
  customer_cpf text,
  customer_email text,
  customer_phone text,
  delivery_method text not null,
  delivery_address text,
  delivery_price numeric(10,2) not null default 0,
  payment_method text not null,
  payment_status text not null default 'pending',
  status text not null default 'pending',
  total_amount numeric(10,2) not null,
  mercado_pago_preference_id text,
  mercado_pago_payment_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table order_items (
  id serial primary key,
  order_id integer not null references orders(id) on delete cascade,
  product_id integer references products(id),
  product_name text not null,
  quantity integer not null,
  unit_price numeric(10,2) not null,
  total_price numeric(10,2) not null,
  created_at timestamptz not null default now()
);

create table vendas (
  id serial primary key,
  order_id integer references orders(id) on delete set null,
  original_sale_id integer references vendas(id) on delete set null,
  cliente_id uuid references customers(id) on delete set null,
  produtos jsonb not null default '[]'::jsonb,
  valor_total numeric(10,2) not null,
  forma_pagamento text not null,
  status text not null default 'pendente',
  tipo_entrega text not null,
  cpf_cliente text,
  criado_em timestamptz not null default now()
);

alter table vendas enable row level security;

create policy vendas_insert on vendas
  for insert
  with check (auth.role() in ('authenticated', 'service_role'));

create policy vendas_select on vendas
  for select
  using (auth.role() in ('authenticated', 'service_role'));

create function vendas_prevent_update_delete() returns trigger as $$
begin
  if tg_op = 'UPDATE' or tg_op = 'DELETE' then
    raise exception 'A tabela vendas é append-only; updates e deletes não são permitidos';
  end if;
  return null;
end;
$$ language plpgsql;

create trigger vendas_append_only
  before update or delete on vendas
  for each row
  execute function vendas_prevent_update_delete();

create function monthly_sales_summary(year_param integer, month_param integer)
returns table(
  forma_pagamento text,
  total_vendido numeric(10,2),
  comissao numeric(10,2),
  vendas_count integer
)
language sql stable as $$
  select
    forma_pagamento,
    sum(valor_total) as total_vendido,
    sum(valor_total) * 0.1 as comissao,
    count(*) as vendas_count
  from vendas
  where status = 'pago'
    and date_trunc('month', criado_em) = make_date(year_param, month_param, 1)
  group by forma_pagamento
$$;
