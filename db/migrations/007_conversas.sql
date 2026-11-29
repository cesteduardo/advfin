-- AdvFin: histórico de conversas da Pesquisa.
--
-- Hoje a demonstração guarda as conversas no navegador (src/components/demo/conversas.ts),
-- já neste formato. Esta tabela recebe o mesmo objeto quando o app entrar no servidor:
-- id, caso_id, titulo, turnos (perguntas, respostas, fontes e datas) e as datas da conversa.
-- O histórico é pessoal, como num chat: cada pessoa vê, renomeia e apaga só as próprias
-- conversas. A trilha de auditoria continua em `consultas`, que não se apaga com a conversa.
-- Rode como dono das tabelas, depois da 006. AINDA NÃO RODOU no Supabase.

begin;

create table conversas (
  id            uuid primary key default gen_random_uuid(),
  escritorio_id uuid not null default app.escritorio_atual() references escritorios(id) on delete cascade,
  usuario_id    uuid not null default app.usuario_atual() references usuarios(id) on delete cascade,
  caso_id       uuid references casos(id) on delete set null,
  titulo        text check (titulo is null or length(btrim(titulo)) between 1 and 80),
  turnos        jsonb not null default '[]'::jsonb check (jsonb_typeof(turnos) = 'array'),
  criada_em     timestamptz not null default now(),
  atualizada_em timestamptz not null default now()
);
create index conversas_pessoa on conversas (usuario_id, atualizada_em desc);
create index conversas_caso on conversas (caso_id, atualizada_em desc) where caso_id is not null;

-- Cada consulta pode apontar a conversa em que foi feita.
alter table consultas add column if not exists conversa_id uuid references conversas(id) on delete set null;

alter table conversas enable row level security;
alter table conversas force row level security;

create policy conversas_dono on conversas for all
  using (escritorio_id = app.escritorio_atual() and usuario_id = app.usuario_atual()
         and (caso_id is null or app.caso_visivel(caso_id)))
  with check (escritorio_id = app.escritorio_atual() and usuario_id = app.usuario_atual()
              and app.pode('usar_ferramentas') and (caso_id is null or app.caso_visivel(caso_id)));

grant select, delete on conversas to app_user;
grant insert (id, caso_id, titulo, turnos) on conversas to app_user;
grant update (caso_id, titulo, turnos, atualizada_em) on conversas to app_user;

commit;
