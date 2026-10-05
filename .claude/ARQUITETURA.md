# Arquitetura — A Magia do Amor

Site de relacionamentos ao estilo Tinder em que cada pessoa só vê, e só é vista por, pessoas do **mesmo nível pago**.

```
mdamor/
├── backend/            FastAPI + SQLAlchemy + SQLite
│   ├── app/
│   │   ├── main.py         cria a app, CORS, monta /uploads, regista routers
│   │   ├── database.py     engine, SessionLocal, Base, get_db
│   │   ├── models.py       User, Payment, Swipe, Match, Message
│   │   ├── schemas.py      modelos Pydantic de entrada/saída
│   │   ├── security.py     hash PBKDF2, JWT, dependência current_user
│   │   ├── levels.py       definição dos 3 níveis e duração (30 dias)
│   │   └── routers/
│   │       ├── auth.py      registo e login
│   │       ├── profile.py   /me, edição de perfil, upload de foto
│   │       ├── levels.py    lista de níveis e pagamentos
│   │       ├── discover.py  feed, swipe, contagem de likes
│   │       └── matches.py   matches, mensagens, desfazer match
│   ├── seed.py         recria a BD com perfis de demonstração
│   ├── uploads/        fotos enviadas (servidas em /uploads)
│   └── magia.db        base SQLite (gerada)
└── frontend/           React 19 + Vite + react-router
    ├── vite.config.js  proxy de /api e /uploads para :8000
    └── src/
        ├── main.jsx        BrowserRouter + AuthProvider
        ├── App.jsx         rotas e guardas (Private / PublicOnly)
        ├── api.js          fetch com token, ApiError, mensagens de erro
        ├── auth.jsx        contexto de sessão (user, login, register, logout)
        ├── levels.js       nomes, tons e símbolos dos níveis; daysLeft
        ├── time.js         timeAgo, clock, shortDate (pt-MZ)
        ├── index.css       todo o estilo (ver DESIGN.md)
        ├── components/     Nav, Avatar/Portrait, LevelBadge, Icon, SwipeCard
        └── pages/          Landing, Login, Register, AuthLayout, Levels,
                            Discover, Matches, Chat, Profile
```

## Regra central: o nível

| Chave | Nome | Preço | Duração |
|---|---|---|---|
| `povao` | Povão | 50 MT | 30 dias |
| `aguenta` | Que se Aguenta | 100 MT | 30 dias |
| `fofinhos` | Fofinhos | 300 MT | 30 dias |

Os níveis são definidos em `backend/app/levels.py`, que é a única fonte de nomes, preços, frases (`tagline`) e vantagens (`perks`). A landing e a página de níveis lêem-nos de `GET /api/levels`. O frontend só guarda a parte visual, em `src/levels.js`.

- Um utilizador tem `level` e `level_expires_at`. A propriedade `has_active_level` é verdadeira quando o nível existe e ainda não expirou.
- A regra é aplicada **no servidor**, em `compatible_filter()` (`routers/discover.py`). Uma pessoa B aparece para A, ou pode receber um swipe de A, só se cumprir tudo isto:
  - B ≠ A;
  - B tem o mesmo `level` que A, com nível activo;
  - B procura o género de A, ou procura `todos`;
  - A procura o género de B, ou procura `todos`.
- Sem nível activo, `/discover` e `/swipe` respondem **402**, e o frontend redirecciona para `/niveis`.
- Um swipe para alguém fora do filtro responde **404**, mesmo que o cliente seja adulterado.
- Pagar o mesmo nível com o nível ainda activo soma 30 dias à data de expiração. Mudar de nível começa um período novo, a contar de agora.
- Os matches e conversas existentes **mantêm-se** quando alguém muda de nível. O match guarda o `level` em que foi criado.

## Modelo de dados

```
User ──< Payment          (histórico de pagamentos)
User ──< Swipe >── User   (from_id → to_id, liked; único por par)
User ──< Match >── User   (user_a < user_b; único por par)
Match ──< Message         (sender_id, body)
```

- **Match:** é criado quando existe um like nos dois sentidos. Os ids são ordenados (`user_a < user_b`), para que o par seja sempre único.
- **Desfazer match** (`DELETE /api/matches/{id}`): apaga o match e as mensagens. Os swipes ficam guardados, por isso a pessoa não volta a aparecer no feed.
- **Datas:** são guardadas em UTC sem fuso (`now_utc()`). O frontend acrescenta `Z` ao interpretá-las.

## API (`/api`)

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| POST | `/auth/register` | — | cria conta → `{token, user}` |
| POST | `/auth/login` | — | → `{token, user}` |
| GET | `/me` | ✓ | perfil do próprio |
| PATCH | `/me` | ✓ | edita nome, idade, cidade, bio, interested_in |
| POST | `/me/photo` | ✓ | multipart `file` (JPG/PNG/WEBP, ≤ 5 MB) |
| GET | `/levels` | — | lista dos níveis |
| POST | `/payments` | ✓ | `{level, method: mpesa\|emola, phone}` → user actualizado |
| GET | `/payments` | ✓ | histórico do próprio |
| GET | `/discover` | ✓ + nível | até 20 perfis compatíveis ainda não vistos, aleatórios |
| POST | `/swipe` | ✓ + nível | `{target_id, liked}` → `{matched, match_id, user}` |
| GET | `/likes/count` | ✓ | quantos do nível gostaram de mim e ainda não vi |
| GET | `/matches` | ✓ | lista ordenada pela última actividade |
| GET | `/matches/{id}` | ✓ | detalhe (só participantes) |
| GET | `/matches/{id}/messages?after=N` | ✓ | mensagens com id > N |
| POST | `/matches/{id}/messages` | ✓ | envia mensagem (≤ 1000 caracteres) |
| DELETE | `/matches/{id}` | ✓ | desfaz o match |
| GET | `/health` | — | `{ok: true}` |

A documentação interactiva está em `http://localhost:8000/docs`.

## Autenticação

- **Palavra-passe:** PBKDF2-SHA256 com 240 000 iterações e salt aleatório, guardada como `salt$hash`.
- **Token:** JWT HS256 com validade de 7 dias, enviado como `Authorization: Bearer`. A chave vem de `SECRET_KEY` (variável de ambiente).
- **No frontend:** o token fica em `localStorage` (`magia.token`). Ao arrancar, `AuthProvider` chama `/me`; se a chamada falhar, apaga o token.

## Fluxos do frontend

- **Rotas:**
  - `/`, `/entrar` e `/registar` são públicas. Quem já tem sessão é enviado para `/descobrir`, ou para `/niveis` se não tiver nível activo.
  - `/niveis`, `/matches`, `/matches/:id` e `/perfil` exigem sessão.
  - `/descobrir` exige sessão **e** nível activo.
- **Descobrir:**
  - Mostra uma pilha de 3 cartões. O swipe faz-se arrastando (pointer events, limiar de 110 px), com os botões ou com as setas ← →.
  - O pedido `/swipe` sai logo, em paralelo com a animação de 380 ms. Se a resposta trouxer `matched`, abre-se o modal de match.
  - Quando restam 3 cartões ou menos, o feed é carregado de novo, sem repetir ids.
- **Chat:** consulta `?after=lastId` a cada 3 s, sem WebSockets. As mensagens enviadas entram logo na lista, sem duplicar ids.
- **Pagamento:** o modal simula 1,6 s de espera pela confirmação USSD e depois chama `POST /payments`.

## Configuração

| Variável | Padrão | Uso |
|---|---|---|
| `SECRET_KEY` | `troque-esta-chave-em-producao` | assinatura do JWT |
| `DATABASE_URL` | `sqlite:///backend/magia.db` | qualquer URL SQLAlchemy (ex.: PostgreSQL) |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | origens permitidas, separadas por vírgula |

## Limitações conhecidas / próximos passos

- **Pagamentos simulados:** `POST /payments` confirma logo. É preciso integrar a API do M-Pesa e do e-Mola, com um callback do operador, e só activar o nível depois dessa confirmação.
- **Sem migrações:** as tabelas são criadas com `create_all`. Para evoluir o esquema, usar Alembic.
- **Chat por polling:** para escalar, passar a WebSockets.
- **Segurança:** não há limite de pedidos (rate limiting), verificação de email nem denúncia ou bloqueio de perfis.
- **Fotos:** ficam no disco local. Em produção, usar armazenamento de objectos (S3 ou semelhante).
