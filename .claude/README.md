# A Magia do Amor

Site de relacionamentos ao estilo Tinder, onde cada pessoa só vê — e só é vista por — pessoas do **mesmo nível**:

| Nível | Preço (30 dias) |
|---|---|
| Povão | 50 MT |
| Que se Aguenta | 100 MT |
| Fofinhos | 300 MT |

- **Frontend:** React + Vite (`frontend/`)
- **Backend:** FastAPI + SQLite (`backend/`)

Documentação: [ARQUITETURA.md](ARQUITETURA.md) · [DESIGN.md](DESIGN.md)

## Arrancar

### Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python seed.py      # opcional: cria perfis de demonstração (apaga a BD)
.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
```
Documentação da API: http://localhost:8000/docs

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Abrir http://localhost:5173 (o Vite reencaminha `/api` e `/uploads` para a porta 8000).

### Contas de demonstração
Palavra-passe `magia123`: `povao@demo.mz`, `aguenta@demo.mz`, `fofinhos@demo.mz`.
Cada uma já tem uma conversa e duas pessoas que lhe deram like (dá like de volta para ver o match).

## Como funciona
1. Registo → escolha do nível → pagamento (M-Pesa / e-Mola).
2. **Descobrir:** arrastar o cartão (ou setas ← →) para passar/gostar. Só aparecem pessoas com o mesmo nível activo e preferências de género compatíveis. A regra é aplicada no servidor (`app/routers/discover.py`), não só na interface.
3. Like mútuo = match → conversa (actualiza a cada 3 s).
4. Renovar o mesmo nível soma 30 dias; mudar de nível começa um novo período. As conversas já existentes mantêm-se.

## Antes de ir para produção
- **Pagamentos são simulados.** `POST /api/payments` em `backend/app/routers/levels.py` confirma logo. Ligar aqui a API real do M-Pesa (Vodacom) / e-Mola (Movitel) e só activar o nível depois da confirmação do operador.
- Definir `SECRET_KEY` (assinatura JWT) e `CORS_ORIGINS` como variáveis de ambiente.
- Para mais utilizadores, trocar SQLite por PostgreSQL via `DATABASE_URL`.
