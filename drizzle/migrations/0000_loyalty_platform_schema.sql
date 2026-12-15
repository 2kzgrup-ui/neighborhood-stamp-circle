-- ========== Types ==========
create type public.app_role as enum ('admin');
create type public.staff_role as enum ('owner', 'manager', 'attendant');
create type public.plan_id as enum ('gratis', 'essencial', 'pro');
create type public.subscription_status as enum ('teste', 'ativa', 'atrasada', 'cancelada');
create type public.movement_type as enum ('cartao_emitido', 'selo_adicionado', 'selo_removido', 'recompensa_resgatada');
create type public.device_platform as enum ('web', 'ios', 'android');
create type public.wallet_provider as enum ('apple_wallet', 'google_wallet');

-- ========== Tables ==========
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique,
  name text not null,
  phone text not null default '',
  phone_digits text generated always as (regexp_replace(phone, '\D', '', 'g')) stored,
  email text not null default '',
  active boolean not null default true,
  created_by uuid,
  created_at timestamptz not null default now()
);
create unique index customers_phone_digits_key on public.customers (phone_digits) where phone_digits <> '';
create index customers_email_idx on public.customers (lower(email));

create table public.establishments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null,
  name text not null,
  category text not null default 'Outro',
  address text not null default '',
  phone text not null default '',
  owner_name text not null default '',
  email text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index establishments_owner_id_idx on public.establishments (owner_id);

create table public.subscriptions (
  establishment_id uuid primary key references public.establishments(id) on delete cascade,
  plan public.plan_id not null default 'gratis',
  status public.subscription_status not null default 'teste',
  updated_at timestamptz not null default now()
);

create table public.staff_members (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  user_id uuid not null,
  role public.staff_role not null default 'attendant',
  display_name text not null default '',
  email text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (establishment_id, user_id)
);
create index staff_members_user_idx on public.staff_members (user_id, establishment_id);

create table public.rewards (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  name text not null,
  description text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index rewards_establishment_idx on public.rewards (establishment_id);

create table public.loyalty_programs (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  name text not null,
  description text not null default '',
  stamps_required integer not null check (stamps_required between 3 and 20),
  reward_id uuid not null references public.rewards(id),
  theme text not null default 'tinta' check (theme in ('tinta', 'lima', 'coral', 'ceu', 'violeta')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index loyalty_programs_establishment_idx on public.loyalty_programs (establishment_id);
create index loyalty_programs_reward_idx on public.loyalty_programs (reward_id);

create table public.loyalty_cards (
  id uuid primary key default gen_random_uuid(),
  public_code text not null unique,
  wallet_serial uuid not null unique default gen_random_uuid(),
  program_id uuid not null references public.loyalty_programs(id),
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  customer_id uuid not null references public.customers(id),
  stamps integer not null default 0 check (stamps >= 0),
  redeemed_count integer not null default 0 check (redeemed_count >= 0),
  created_at timestamptz not null default now(),
  unique (program_id, customer_id)
);
create index loyalty_cards_establishment_idx on public.loyalty_cards (establishment_id, created_at desc);
create index loyalty_cards_customer_idx on public.loyalty_cards (customer_id);

create table public.redemptions (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references public.loyalty_cards(id) on delete cascade,
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  customer_id uuid not null references public.customers(id),
  reward_id uuid references public.rewards(id),
  reward_name text not null default '',
  stamps_used integer not null,
  redeemed_by uuid not null,
  created_at timestamptz not null default now()
);
create index redemptions_card_idx on public.redemptions (card_id);
create index redemptions_establishment_idx on public.redemptions (establishment_id, created_at desc);
create index redemptions_customer_idx on public.redemptions (customer_id);
create index redemptions_reward_idx on public.redemptions (reward_id);

create table public.stamps (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references public.loyalty_cards(id) on delete cascade,
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  customer_id uuid not null references public.customers(id),
  granted_by uuid not null,
  note text not null default '',
  created_at timestamptz not null default now(),
  voided_at timestamptz,
  voided_by uuid,
  void_reason text,
  redemption_id uuid references public.redemptions(id)
);
create index stamps_card_idx on public.stamps (card_id, created_at desc);
create index stamps_establishment_idx on public.stamps (establishment_id);
create index stamps_customer_idx on public.stamps (customer_id);
create index stamps_redemption_idx on public.stamps (redemption_id);

create table public.movements (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references public.loyalty_cards(id) on delete cascade,
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  customer_id uuid not null references public.customers(id),
  type public.movement_type not null,
  amount integer not null default 0,
  note text not null default '',
  actor_id uuid,
  created_at timestamptz not null default now()
);
create index movements_establishment_idx on public.movements (establishment_id, created_at desc);
create index movements_customer_idx on public.movements (customer_id, created_at desc);
create index movements_card_idx on public.movements (card_id, created_at desc);

create table public.devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  device_key text not null,
  platform public.device_platform not null default 'web',
  label text not null default '',
  user_agent text not null default '',
  push_token text,
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id, device_key)
);

create table public.wallet_passes (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references public.loyalty_cards(id) on delete cascade,
  provider public.wallet_provider not null,
  external_id text,
  status text not null default 'pendente',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (card_id, provider)
);

-- ========== Grants: read-only for signed-in users; every write goes through the functions below ==========
grant select on public.profiles, public.user_roles, public.customers, public.establishments, public.subscriptions,
  public.staff_members, public.rewards, public.loyalty_programs, public.loyalty_cards, public.redemptions,
  public.stamps, public.movements, public.devices, public.wallet_passes to authenticated;
grant all on public.profiles, public.user_roles, public.customers, public.establishments, public.subscriptions,
  public.staff_members, public.rewards, public.loyalty_programs, public.loyalty_cards, public.redemptions,
  public.stamps, public.movements, public.devices, public.wallet_passes to service_role;

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.customers enable row level security;
alter table public.establishments enable row level security;
alter table public.subscriptions enable row level security;
alter table public.staff_members enable row level security;
alter table public.rewards enable row level security;
alter table public.loyalty_programs enable row level security;
alter table public.loyalty_cards enable row level security;
alter table public.redemptions enable row level security;
alter table public.stamps enable row level security;
alter table public.movements enable row level security;
alter table public.devices enable row level security;
alter table public.wallet_passes enable row level security;

-- ========== Access helpers (security definer so policies never recurse) ==========
create function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create function public.my_staff_establishment_ids()
returns setof uuid language sql stable security definer set search_path = public as $$
  select establishment_id from public.staff_members where user_id = auth.uid() and active
$$;

create function public.my_customer_ids()
returns setof uuid language sql stable security definer set search_path = public as $$
  select id from public.customers where user_id = auth.uid()
$$;

create function public.my_card_establishment_ids()
returns setof uuid language sql stable security definer set search_path = public as $$
  select c.establishment_id from public.loyalty_cards c
  join public.customers cu on cu.id = c.customer_id
  where cu.user_id = auth.uid()
$$;

create function public.my_staff_customer_ids()
returns setof uuid language sql stable security definer set search_path = public as $$
  select c.customer_id from public.loyalty_cards c
  where c.establishment_id in (
    select establishment_id from public.staff_members where user_id = auth.uid() and active
  )
$$;

-- ========== Policies (read only) ==========
create policy "Own profile or admin" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

create policy "Own roles" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Own record, own establishment's customers, or admin" on public.customers for select to authenticated
  using (
    user_id = (select auth.uid())
    or id in (select public.my_staff_customer_ids())
    or (select public.has_role((select auth.uid()), 'admin'))
  );

create policy "Staff, card holders, or admin" on public.establishments for select to authenticated
  using (
    id in (select public.my_staff_establishment_ids())
    or id in (select public.my_card_establishment_ids())
    or (select public.has_role((select auth.uid()), 'admin'))
  );

create policy "Staff or admin" on public.subscriptions for select to authenticated
  using (
    establishment_id in (select public.my_staff_establishment_ids())
    or (select public.has_role((select auth.uid()), 'admin'))
  );

create policy "Same establishment, self, or admin" on public.staff_members for select to authenticated
  using (
    user_id = (select auth.uid())
    or establishment_id in (select public.my_staff_establishment_ids())
    or (select public.has_role((select auth.uid()), 'admin'))
  );

create policy "Staff, card holders, or admin" on public.rewards for select to authenticated
  using (
    establishment_id in (select public.my_staff_establishment_ids())
    or establishment_id in (select public.my_card_establishment_ids())
    or (select public.has_role((select auth.uid()), 'admin'))
  );

create policy "Staff, card holders, or admin" on public.loyalty_programs for select to authenticated
  using (
    establishment_id in (select public.my_staff_establishment_ids())
    or establishment_id in (select public.my_card_establishment_ids())
    or (select public.has_role((select auth.uid()), 'admin'))
  );

create policy "Card owner, staff, or admin" on public.loyalty_cards for select to authenticated
  using (
    customer_id in (select public.my_customer_ids())
    or establishment_id in (select public.my_staff_establishment_ids())
    or (select public.has_role((select auth.uid()), 'admin'))
  );

create policy "Card owner, staff, or admin" on public.redemptions for select to authenticated
  using (
    customer_id in (select public.my_customer_ids())
    or establishment_id in (select public.my_staff_establishment_ids())
    or (select public.has_role((select auth.uid()), 'admin'))
  );

create policy "Card owner, staff, or admin" on public.stamps for select to authenticated
  using (
    customer_id in (select public.my_customer_ids())
    or establishment_id in (select public.my_staff_establishment_ids())
    or (select public.has_role((select auth.uid()), 'admin'))
  );

create policy "Card owner, staff, or admin" on public.movements for select to authenticated
  using (
    customer_id in (select public.my_customer_ids())
    or establishment_id in (select public.my_staff_establishment_ids())
    or (select public.has_role((select auth.uid()), 'admin'))
  );

create policy "Own devices" on public.devices for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Passes of visible cards" on public.wallet_passes for select to authenticated
  using (card_id in (select id from public.loyalty_cards));

-- ========== Internal helpers (not callable from the app) ==========
create function public._uid() returns uuid language plpgsql stable set search_path = public as $$
declare v uuid := auth.uid();
begin
  if v is null then raise exception 'Faça login para continuar.'; end if;
  return v;
end $$;

create function public._require_admin() returns uuid language plpgsql stable security definer set search_path = public as $$
declare v uuid := public._uid();
begin
  if not public.has_role(v, 'admin') then raise exception 'Apenas administradores podem fazer isto.'; end if;
  return v;
end $$;

-- p_level: 0 = any staff, 1 = owner or manager, 2 = owner only
create function public._require_staff(p_establishment uuid, p_level integer default 0)
returns public.establishments language plpgsql stable security definer set search_path = public as $$
declare
  v_uid uuid := public._uid();
  v_est public.establishments;
  v_role public.staff_role;
begin
  select * into v_est from public.establishments where id = p_establishment;
  if not found then raise exception 'Estabelecimento não encontrado.'; end if;
  select role into v_role from public.staff_members
    where establishment_id = p_establishment and user_id = v_uid and active;
  if not found then raise exception 'Você não faz parte da equipe deste estabelecimento.'; end if;
  if p_level >= 1 and v_role = 'attendant' then
    raise exception 'Apenas o responsável ou um gerente pode fazer isto.';
  end if;
  if p_level >= 2 and v_role <> 'owner' then
    raise exception 'Apenas o responsável pelo estabelecimento pode fazer isto.';
  end if;
  return v_est;
end $$;

create function public._generate_card_code() returns text language sql volatile set search_path = public as $$
  select 'SL-' || substr(h, 1, 4) || '-' || substr(h, 5, 4) || '-' || substr(h, 9, 4)
  from (select upper(replace(gen_random_uuid()::text, '-', '')) as h) s
$$;

create function public._log_movement(p_card public.loyalty_cards, p_type public.movement_type, p_amount integer, p_note text)
returns void language sql security definer set search_path = public as $$
  insert into public.movements (card_id, establishment_id, customer_id, type, amount, note, actor_id)
  values (p_card.id, p_card.establishment_id, p_card.customer_id, p_type, p_amount, coalesce(p_note, ''), auth.uid())
$$;

create function public._issue_card(p_program public.loyalty_programs, p_customer uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_card public.loyalty_cards; v_active boolean;
begin
  if not p_program.active then raise exception 'Este modelo de cartão está pausado.'; end if;
  select active into v_active from public.customers where id = p_customer;
  if not found then raise exception 'Cliente não encontrado.'; end if;
  if not v_active then raise exception 'Este cliente está bloqueado na plataforma.'; end if;
  if exists (select 1 from public.loyalty_cards where program_id = p_program.id and customer_id = p_customer) then
    raise exception 'Este cliente já tem este cartão.';
  end if;
  insert into public.loyalty_cards (public_code, program_id, establishment_id, customer_id)
  values (public._generate_card_code(), p_program.id, p_program.establishment_id, p_customer)
  returning * into v_card;
  perform public._log_movement(v_card, 'cartao_emitido', 0, '');
  return v_card.id;
end $$;

create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), 120))
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ========== Operations the app calls. Each one checks who is calling and validates the rule. ==========

-- Customer: create or link my own customer record
create function public.ensure_customer(p_name text, p_phone text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := public._uid();
  v_id uuid;
  v_email text;
  v_name text := btrim(coalesce(p_name, ''));
  v_phone text := btrim(coalesce(p_phone, ''));
  v_digits text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
begin
  select id into v_id from public.customers where user_id = v_uid;
  if found then return v_id; end if;
  if length(v_name) < 2 then raise exception 'Informe seu nome.'; end if;
  if length(v_digits) < 10 or length(v_digits) > 13 then raise exception 'Informe um telefone com DDD.'; end if;

  select lower(email) into v_email from auth.users where id = v_uid and email_confirmed_at is not null;
  if v_email is not null and v_email <> '' then
    select id into v_id from public.customers
      where user_id is null and lower(email) = v_email order by created_at limit 1 for update;
    if found then
      update public.customers set user_id = v_uid, name = left(v_name, 120) where id = v_id;
      return v_id;
    end if;
  end if;

  if exists (select 1 from public.customers where phone_digits = v_digits) then
    raise exception 'Este telefone já está cadastrado. Se você recebeu um cartão no balcão, informe o código do cartão para vinculá-lo à sua conta.';
  end if;

  insert into public.customers (user_id, name, phone, email, created_by)
  values (v_uid, left(v_name, 120), left(v_phone, 30), coalesce(v_email, ''), v_uid)
  returning id into v_id;
  update public.profiles set phone = left(v_phone, 30), updated_at = now() where id = v_uid;
  return v_id;
end $$;

-- Customer: bring a card issued at the counter into my account, using its code
create function public.claim_card(p_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := public._uid();
  v_card public.loyalty_cards;
  v_other public.customers;
  v_mine uuid;
begin
  select * into v_card from public.loyalty_cards where public_code = upper(btrim(coalesce(p_code, '')));
  if not found then raise exception 'Código de cartão não encontrado.'; end if;
  select * into v_other from public.customers where id = v_card.customer_id for update;
  if v_other.user_id = v_uid then return v_card.id; end if;
  if v_other.user_id is not null then raise exception 'Este cartão já pertence a outra conta.'; end if;

  select id into v_mine from public.customers where user_id = v_uid;
  if not found then
    update public.customers set user_id = v_uid where id = v_other.id;
    return v_card.id;
  end if;

  if exists (select 1 from public.loyalty_cards where customer_id = v_mine and program_id = v_card.program_id) then
    raise exception 'Você já tem um cartão deste programa.';
  end if;

  create temporary table _moved on commit drop as
    select id from public.loyalty_cards c
    where c.customer_id = v_other.id
      and not exists (select 1 from public.loyalty_cards m where m.customer_id = v_mine and m.program_id = c.program_id);
  update public.loyalty_cards set customer_id = v_mine where id in (select id from _moved);
  update public.stamps set customer_id = v_mine where card_id in (select id from _moved);
  update public.redemptions set customer_id = v_mine where card_id in (select id from _moved);
  update public.movements set customer_id = v_mine where card_id in (select id from _moved);
  drop table _moved;
  if not exists (select 1 from public.loyalty_cards where customer_id = v_other.id) then
    delete from public.customers where id = v_other.id;
  end if;
  return v_card.id;
end $$;

-- Merchant: establishment
create function public.create_establishment(p_name text, p_category text, p_address text, p_phone text, p_owner_name text, p_email text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public._uid(); v_id uuid; v_email text;
begin
  if length(btrim(coalesce(p_name, ''))) < 2 then raise exception 'Informe o nome do estabelecimento.'; end if;
  if length(btrim(coalesce(p_owner_name, ''))) < 2 then raise exception 'Informe o nome do responsável.'; end if;
  if (select count(*) from public.establishments where owner_id = v_uid) >= 20 then
    raise exception 'Limite de estabelecimentos por conta atingido.';
  end if;
  insert into public.establishments (owner_id, name, category, address, phone, owner_name, email)
  values (v_uid, left(btrim(p_name), 120), left(coalesce(nullif(btrim(p_category), ''), 'Outro'), 60),
          left(btrim(coalesce(p_address, '')), 200), left(btrim(coalesce(p_phone, '')), 30),
          left(btrim(p_owner_name), 120), left(btrim(coalesce(p_email, '')), 200))
  returning id into v_id;
  select email into v_email from auth.users where id = v_uid;
  insert into public.staff_members (establishment_id, user_id, role, display_name, email)
  values (v_id, v_uid, 'owner', left(btrim(p_owner_name), 120), coalesce(v_email, ''));
  insert into public.subscriptions (establishment_id) values (v_id);
  return v_id;
end $$;

create function public.update_establishment(p_id uuid, p_name text, p_category text, p_address text, p_phone text, p_owner_name text, p_email text)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform public._require_staff(p_id, 1);
  if length(btrim(coalesce(p_name, ''))) < 2 then raise exception 'Informe o nome do estabelecimento.'; end if;
  if length(btrim(coalesce(p_owner_name, ''))) < 2 then raise exception 'Informe o nome do responsável.'; end if;
  update public.establishments set
    name = left(btrim(p_name), 120),
    category = left(coalesce(nullif(btrim(p_category), ''), 'Outro'), 60),
    address = left(btrim(coalesce(p_address, '')), 200),
    phone = left(btrim(coalesce(p_phone, '')), 30),
    owner_name = left(btrim(p_owner_name), 120),
    email = left(btrim(coalesce(p_email, '')), 200)
  where id = p_id;
end $$;

-- Merchant: staff (owner only)
create function public.add_staff(p_establishment uuid, p_email text, p_role public.staff_role)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_user uuid; v_name text; v_id uuid; v_email text := lower(btrim(coalesce(p_email, '')));
begin
  perform public._require_staff(p_establishment, 2);
  if p_role = 'owner' then raise exception 'Escolha gerente ou atendente.'; end if;
  select id into v_user from auth.users where lower(email) = v_email and email_confirmed_at is not null;
  if not found then
    raise exception 'Não há conta na Selly com este e-mail. Peça para a pessoa criar a conta primeiro.';
  end if;
  if exists (select 1 from public.staff_members where establishment_id = p_establishment and user_id = v_user and role = 'owner') then
    raise exception 'Esta pessoa já é a responsável pelo estabelecimento.';
  end if;
  select full_name into v_name from public.profiles where id = v_user;
  insert into public.staff_members (establishment_id, user_id, role, display_name, email)
  values (p_establishment, v_user, p_role, coalesce(v_name, ''), v_email)
  on conflict (establishment_id, user_id) do update set role = excluded.role, active = true
  returning id into v_id;
  return v_id;
end $$;

create function public.set_staff_active(p_staff uuid, p_active boolean)
returns void language plpgsql security definer set search_path = public as $$
declare v_staff public.staff_members;
begin
  select * into v_staff from public.staff_members where id = p_staff;
  if not found then raise exception 'Funcionário não encontrado.'; end if;
  perform public._require_staff(v_staff.establishment_id, 2);
  if v_staff.role = 'owner' then raise exception 'O responsável não pode ser desativado.'; end if;
  update public.staff_members set active = p_active where id = p_staff;
end $$;

-- Merchant: rewards and card models (owner or manager)
create function public.create_reward(p_establishment uuid, p_name text, p_description text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  perform public._require_staff(p_establishment, 1);
  if length(btrim(coalesce(p_name, ''))) < 2 then raise exception 'Informe o nome da recompensa.'; end if;
  insert into public.rewards (establishment_id, name, description)
  values (p_establishment, left(btrim(p_name), 120), left(btrim(coalesce(p_description, '')), 300))
  returning id into v_id;
  return v_id;
end $$;

create function public.set_reward_active(p_reward uuid, p_active boolean)
returns void language plpgsql security definer set search_path = public as $$
declare v_est uuid;
begin
  select establishment_id into v_est from public.rewards where id = p_reward;
  if not found then raise exception 'Recompensa não encontrada.'; end if;
  perform public._require_staff(v_est, 1);
  update public.rewards set active = p_active where id = p_reward;
end $$;

create function public.create_program(p_establishment uuid, p_name text, p_description text, p_stamps_required integer, p_reward uuid, p_theme text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  perform public._require_staff(p_establishment, 1);
  if length(btrim(coalesce(p_name, ''))) < 2 then raise exception 'Informe o nome do cartão.'; end if;
  if p_stamps_required is null or p_stamps_required < 3 or p_stamps_required > 20 then
    raise exception 'O cartão deve ter entre 3 e 20 selos.';
  end if;
  if not exists (select 1 from public.rewards where id = p_reward and establishment_id = p_establishment) then
    raise exception 'Escolha uma recompensa do seu estabelecimento.';
  end if;
  if p_theme not in ('tinta', 'lima', 'coral', 'ceu', 'violeta') then raise exception 'Escolha uma cor válida.'; end if;
  insert into public.loyalty_programs (establishment_id, name, description, stamps_required, reward_id, theme)
  values (p_establishment, left(btrim(p_name), 120), left(btrim(coalesce(p_description, '')), 300), p_stamps_required, p_reward, p_theme)
  returning id into v_id;
  return v_id;
end $$;

create function public.set_program_active(p_program uuid, p_active boolean)
returns void language plpgsql security definer set search_path = public as $$
declare v_est uuid;
begin
  select establishment_id into v_est from public.loyalty_programs where id = p_program;
  if not found then raise exception 'Modelo de cartão não encontrado.'; end if;
  perform public._require_staff(v_est, 1);
  update public.loyalty_programs set active = p_active where id = p_program;
end $$;

-- Merchant: customers and cards (any staff)
create function public.register_customer_in_store(p_program uuid, p_name text, p_phone text, p_email text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_program public.loyalty_programs;
  v_est public.establishments;
  v_customer uuid;
  v_name text := btrim(coalesce(p_name, ''));
  v_digits text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
begin
  select * into v_program from public.loyalty_programs where id = p_program;
  if not found then raise exception 'Escolha um modelo de cartão.'; end if;
  v_est := public._require_staff(v_program.establishment_id, 0);
  if not v_est.active then raise exception 'Este estabelecimento está suspenso e não pode movimentar cartões.'; end if;
  if length(v_digits) < 10 or length(v_digits) > 13 then raise exception 'Informe um telefone com DDD.'; end if;

  select id into v_customer from public.customers where phone_digits = v_digits;
  if not found then
    if length(v_name) < 2 then raise exception 'Informe o nome do cliente.'; end if;
    insert into public.customers (name, phone, email, created_by)
    values (left(v_name, 120), left(btrim(p_phone), 30), left(lower(btrim(coalesce(p_email, ''))), 200), auth.uid())
    returning id into v_customer;
  end if;
  return public._issue_card(v_program, v_customer);
end $$;

create function public.issue_card(p_program uuid, p_customer uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_program public.loyalty_programs; v_est public.establishments;
begin
  select * into v_program from public.loyalty_programs where id = p_program;
  if not found then raise exception 'Escolha um modelo de cartão.'; end if;
  v_est := public._require_staff(v_program.establishment_id, 0);
  if not v_est.active then raise exception 'Este estabelecimento está suspenso e não pode movimentar cartões.'; end if;
  if not exists (select 1 from public.loyalty_cards where customer_id = p_customer and establishment_id = v_est.id) then
    raise exception 'Cliente não encontrado neste estabelecimento.';
  end if;
  return public._issue_card(v_program, p_customer);
end $$;

-- One stamp at a time, never past the number the card needs
create function public.add_stamp(p_card uuid, p_note text default '')
returns integer language plpgsql security definer set search_path = public as $$
declare
  v_card public.loyalty_cards;
  v_est public.establishments;
  v_required integer;
begin
  select * into v_card from public.loyalty_cards where id = p_card for update;
  if not found then raise exception 'Cartão não encontrado.'; end if;
  v_est := public._require_staff(v_card.establishment_id, 0);
  if not v_est.active then raise exception 'Este estabelecimento está suspenso e não pode movimentar cartões.'; end if;
  if not (select active from public.customers where id = v_card.customer_id) then
    raise exception 'Este cliente está bloqueado na plataforma.';
  end if;
  select stamps_required into v_required from public.loyalty_programs where id = v_card.program_id;
  if v_card.stamps >= v_required then
    raise exception 'Cartão completo. Resgate a recompensa antes de adicionar novos selos.';
  end if;
  insert into public.stamps (card_id, establishment_id, customer_id, granted_by, note)
  values (v_card.id, v_card.establishment_id, v_card.customer_id, auth.uid(), left(btrim(coalesce(p_note, '')), 200));
  update public.loyalty_cards set stamps = stamps + 1 where id = v_card.id;
  perform public._log_movement(v_card, 'selo_adicionado', 1, left(btrim(coalesce(p_note, '')), 200));
  return v_card.stamps + 1;
end $$;

-- Removing a stamp needs a manager and a reason, and never goes below zero
create function public.remove_stamp(p_card uuid, p_reason text)
returns integer language plpgsql security definer set search_path = public as $$
declare
  v_card public.loyalty_cards;
  v_est public.establishments;
  v_reason text := left(btrim(coalesce(p_reason, '')), 200);
begin
  select * into v_card from public.loyalty_cards where id = p_card for update;
  if not found then raise exception 'Cartão não encontrado.'; end if;
  v_est := public._require_staff(v_card.establishment_id, 1);
  if not v_est.active then raise exception 'Este estabelecimento está suspenso e não pode movimentar cartões.'; end if;
  if length(v_reason) < 3 then raise exception 'Informe o motivo da remoção do selo.'; end if;
  if v_card.stamps <= 0 then raise exception 'Este cartão não tem selos para remover.'; end if;
  update public.stamps set voided_at = now(), voided_by = auth.uid(), void_reason = v_reason
  where id = (
    select id from public.stamps
    where card_id = v_card.id and voided_at is null and redemption_id is null
    order by created_at desc limit 1
  );
  update public.loyalty_cards set stamps = stamps - 1 where id = v_card.id;
  perform public._log_movement(v_card, 'selo_removido', 1, v_reason);
  return v_card.stamps - 1;
end $$;

-- Redeeming needs a full card and starts it again from zero
create function public.redeem_reward(p_card uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_card public.loyalty_cards;
  v_est public.establishments;
  v_program public.loyalty_programs;
  v_reward_name text;
  v_redemption uuid;
begin
  select * into v_card from public.loyalty_cards where id = p_card for update;
  if not found then raise exception 'Cartão não encontrado.'; end if;
  v_est := public._require_staff(v_card.establishment_id, 0);
  if not v_est.active then raise exception 'Este estabelecimento está suspenso e não pode movimentar cartões.'; end if;
  select * into v_program from public.loyalty_programs where id = v_card.program_id;
  if v_card.stamps < v_program.stamps_required then
    raise exception 'O cartão ainda não tem selos suficientes para o resgate.';
  end if;
  select name into v_reward_name from public.rewards where id = v_program.reward_id;
  insert into public.redemptions (card_id, establishment_id, customer_id, reward_id, reward_name, stamps_used, redeemed_by)
  values (v_card.id, v_card.establishment_id, v_card.customer_id, v_program.reward_id, coalesce(v_reward_name, ''), v_card.stamps, auth.uid())
  returning id into v_redemption;
  update public.stamps set redemption_id = v_redemption
    where card_id = v_card.id and voided_at is null and redemption_id is null;
  update public.loyalty_cards set stamps = 0, redeemed_count = redeemed_count + 1 where id = v_card.id;
  perform public._log_movement(v_card, 'recompensa_resgatada', 1, coalesce(v_reward_name, ''));
  return v_redemption;
end $$;

-- Admin
create function public.admin_set_establishment_active(p_id uuid, p_active boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform public._require_admin();
  update public.establishments set active = p_active where id = p_id;
  if not found then raise exception 'Estabelecimento não encontrado.'; end if;
end $$;

create function public.admin_set_customer_active(p_id uuid, p_active boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform public._require_admin();
  update public.customers set active = p_active where id = p_id;
  if not found then raise exception 'Cliente não encontrado.'; end if;
end $$;

create function public.admin_set_subscription(p_id uuid, p_plan public.plan_id, p_status public.subscription_status)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform public._require_admin();
  update public.subscriptions set plan = p_plan, status = p_status, updated_at = now() where establishment_id = p_id;
  if not found then raise exception 'Estabelecimento não encontrado.'; end if;
end $$;

-- Devices of the signed-in user
create function public.register_device(p_device_key text, p_platform public.device_platform, p_label text, p_user_agent text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_uid uuid := public._uid(); v_id uuid;
begin
  if length(coalesce(p_device_key, '')) < 8 or length(p_device_key) > 100 then raise exception 'Dispositivo inválido.'; end if;
  insert into public.devices (user_id, device_key, platform, label, user_agent)
  values (v_uid, p_device_key, p_platform, left(coalesce(p_label, ''), 80), left(coalesce(p_user_agent, ''), 300))
  on conflict (user_id, device_key) do update
    set last_seen_at = now(), label = excluded.label, user_agent = excluded.user_agent
  returning id into v_id;
  return v_id;
end $$;

create function public.remove_device(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.devices where id = p_id and user_id = public._uid();
end $$;

-- Totals for dashboards: runs as the caller, so row-level security decides what is counted
create function public.movement_counts()
returns table (establishment_id uuid, type public.movement_type, total bigint)
language sql stable security invoker set search_path = public as $$
  select m.establishment_id, m.type, count(*) from public.movements m group by 1, 2
$$;

-- ========== Function permissions: nothing for signed-out callers; internals for nobody ==========
do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as sig, p.proname
    from pg_proc p where p.pronamespace = 'public'::regnamespace
  loop
    execute format('revoke execute on function %s from public, anon', f.sig);
    if f.proname like '\_%' or f.proname = 'handle_new_user' then
      execute format('revoke execute on function %s from authenticated', f.sig);
    else
      execute format('grant execute on function %s to authenticated, service_role', f.sig);
    end if;
  end loop;
end $$;