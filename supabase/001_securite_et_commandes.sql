-- =====================================================================
-- DAKAR DREAMERS — Étape 1 : sécurité + commandes fiables
-- À coller dans Supabase > SQL Editor > New query > Run (une seule fois).
-- Le script peut être relancé sans danger (il est "idempotent").
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) Rôles : table profiles (CUSTOMER / ADMIN)
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  email      text,
  full_name  text,
  role       text not null default 'CUSTOMER' check (role in ('CUSTOMER','ADMIN')),
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated using (auth.uid() = id);
-- Volontairement AUCUNE règle insert/update/delete : personne ne peut se donner le rôle ADMIN
-- depuis le navigateur. Seul le serveur du site (clé service_role) peut changer un rôle.

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Profils pour les comptes déjà existants
insert into public.profiles (id, email)
select id, email from auth.users
on conflict (id) do nothing;

-- Compte administrateur principal (adresse déjà CONFIRMÉE uniquement)
update public.profiles p
set role = 'ADMIN'
from auth.users u
where u.id = p.id
  and lower(u.email) = lower('dakardreamers@gmail.com')
  and u.email_confirmed_at is not null;

-- ---------------------------------------------------------------------
-- 2) Commandes : nouvelles colonnes
-- ---------------------------------------------------------------------
alter table public.orders
  add column if not exists user_id             uuid references auth.users(id) on delete set null,
  add column if not exists public_token        text,
  add column if not exists payment_ref         text,
  add column if not exists payment_token       text,
  add column if not exists payment_notif_token text,
  add column if not exists paid_at             timestamptz,
  add column if not exists stock_released      boolean not null default false;

create unique index if not exists orders_reference_key       on public.orders (reference);
create index        if not exists orders_user_id_idx         on public.orders (user_id);
create index        if not exists orders_payment_ref_idx     on public.orders (payment_ref);
create index        if not exists orders_payment_notif_idx   on public.orders (payment_notif_token);

-- Anciennes commandes : on les rattache aux comptes (e-mail confirmé) et on leur donne un jeton
update public.orders o
set user_id = u.id
from auth.users u
where o.user_id is null
  and o.customer_email is not null
  and lower(o.customer_email) = lower(u.email)
  and u.email_confirmed_at is not null;

update public.orders
set public_token = md5(random()::text || clock_timestamp()::text || id::text)
where public_token is null;

-- Un produit ne peut jamais être à 0 FCFA ou moins (les anciennes lignes ne sont pas contrôlées)
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'products_price_positive') then
    alter table public.products add constraint products_price_positive check (price_fcfa > 0) not valid;
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 3) Règles de sécurité (RLS) : on repart de zéro pour products et orders
-- ---------------------------------------------------------------------
do $$
declare r record;
begin
  for r in
    select policyname, tablename from pg_policies
    where schemaname = 'public' and tablename in ('products', 'orders')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

alter table public.products enable row level security;
alter table public.orders   enable row level security;

-- Produits : le public ne voit QUE les produits en ligne. Toute modification passe par le serveur.
create policy "products_public_read_active" on public.products
  for select to anon, authenticated using (is_active = true);

-- Commandes : un client connecté ne voit que SES commandes. Création/modification : serveur uniquement.
create policy "orders_select_own" on public.orders
  for select to authenticated using (auth.uid() = user_id);

-- Messages du formulaire de contact : n'importe qui peut en envoyer (avec limites), personne ne peut les lire
-- depuis le navigateur (tu les lis dans Supabase > Table Editor > messages).
drop policy if exists "admin_can_read_messages" on public.messages;
drop policy if exists "anyone_can_send_message" on public.messages;
create policy "anyone_can_send_message" on public.messages
  for insert to anon, authenticated
  with check (
    char_length(name)    between 1 and 100 and
    char_length(email)   between 3 and 150 and
    char_length(message) between 1 and 5000 and
    coalesce(char_length(subject), 0) <= 200
  );

-- ---------------------------------------------------------------------
-- 4) Fonction : créer une commande + réserver le stock, en une seule transaction
--    Les prix viennent de la table products, jamais du navigateur.
-- ---------------------------------------------------------------------
create or replace function public.place_order(
  p_user_id        uuid,
  p_customer       jsonb,
  p_items          jsonb,
  p_payment_method text,
  p_reference      text,
  p_public_token   text,
  p_expected_total integer,
  p_free_from      integer,
  p_shipping_fee   integer
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  it         jsonb;
  prod       public.products%rowtype;
  v_qty      integer;
  v_subtotal integer := 0;
  v_shipping integer;
  v_total    integer;
  v_lines    jsonb := '[]'::jsonb;
  v_image    text;
  v_order    public.orders%rowtype;
begin
  if p_payment_method not in ('wave', 'orange', 'cod') then
    raise exception 'BAD_PAYMENT';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_CART';
  end if;

  for it in select * from jsonb_array_elements(p_items) loop
    v_qty := (it->>'qty')::integer;
    if v_qty is null or v_qty < 1 then raise exception 'BAD_QTY'; end if;

    -- verrouille la ligne produit : deux clients ne peuvent pas acheter le dernier article en même temps
    select * into prod from public.products where id = (it->>'id')::uuid for update;
    if not found or prod.is_active is not true or prod.price_fcfa is null or prod.price_fcfa <= 0 then
      raise exception 'PRODUCT_UNAVAILABLE';
    end if;

    if coalesce(array_length(prod.sizes, 1), 0) > 0
       and not ((it->>'size') = any (prod.sizes)) then
      raise exception 'BAD_SIZE';
    end if;

    if prod.stock is not null then
      if prod.stock < v_qty then
        raise exception 'OUT_OF_STOCK:%', prod.name;
      end if;
      update public.products set stock = stock - v_qty where id = prod.id;
    end if;

    -- photo de la couleur choisie si elle existe, sinon première photo du produit
    select elem->'images'->>0 into v_image
    from jsonb_array_elements(coalesce(prod.variants, '[]'::jsonb)) elem
    where elem->>'color' = it->>'color'
    limit 1;
    v_image := coalesce(v_image, prod.images[1], '');

    v_subtotal := v_subtotal + prod.price_fcfa * v_qty;
    v_lines := v_lines || jsonb_build_array(jsonb_build_object(
      'id', prod.id, 'slug', prod.slug, 'name', prod.name,
      'price_fcfa', prod.price_fcfa, 'image', v_image,
      'size', coalesce(it->>'size', ''),
      'color', coalesce(nullif(it->>'color', ''), 'Standard'),
      'qty', v_qty
    ));
  end loop;

  v_shipping := case when v_subtotal >= p_free_from then 0 else p_shipping_fee end;
  v_total    := v_subtotal + v_shipping;

  -- le client a vu un total différent (prix modifié entre-temps) : on annule tout (stock inclus)
  if p_expected_total is not null and p_expected_total <> v_total then
    raise exception 'PRICE_CHANGED';
  end if;

  insert into public.orders (
    reference, public_token, user_id,
    customer_name, customer_phone, customer_email, address, city,
    items, subtotal_fcfa, shipping_fcfa, total_fcfa,
    payment_method, payment_status, status
  ) values (
    p_reference, p_public_token, p_user_id,
    p_customer->>'name', p_customer->>'phone', p_customer->>'email',
    p_customer->>'address', p_customer->>'city',
    v_lines, v_subtotal, v_shipping, v_total,
    p_payment_method, 'pending', 'pending'
  ) returning * into v_order;

  return to_jsonb(v_order);
end $$;

-- ---------------------------------------------------------------------
-- 5) Fonction : remettre le stock en vente (annulation / paiement échoué), une seule fois
-- ---------------------------------------------------------------------
create or replace function public.release_order_stock(p_order_id uuid)
returns void
language plpgsql security definer set search_path = public as $$
declare
  o  public.orders%rowtype;
  it jsonb;
begin
  select * into o from public.orders where id = p_order_id for update;
  if not found or o.stock_released then return; end if;

  for it in select * from jsonb_array_elements(o.items) loop
    update public.products
    set stock = stock + (it->>'qty')::integer
    where id = (it->>'id')::uuid and stock is not null;
  end loop;

  update public.orders set stock_released = true where id = p_order_id;
end $$;

-- Ces deux fonctions ne sont appelables que par le serveur du site (service_role)
revoke all on function public.place_order(uuid, jsonb, jsonb, text, text, text, integer, integer, integer)
  from public, anon, authenticated;
revoke all on function public.release_order_stock(uuid)
  from public, anon, authenticated;
grant execute on function public.place_order(uuid, jsonb, jsonb, text, text, text, integer, integer, integer)
  to service_role;
grant execute on function public.release_order_stock(uuid)
  to service_role;

-- ---------------------------------------------------------------------
-- 6) Contrôle final (doit afficher peu de lignes, aucune "true" pour insert/update/delete)
-- ---------------------------------------------------------------------
select tablename, policyname, cmd, roles
from pg_policies
where schemaname = 'public'
order by tablename, policyname;
