# A Magia do Amor

Site de relacionamentos ao estilo Tinder em que cada pessoa só vê pessoas do seu nível pago (Povão 50 MT, Que se Aguenta 100 MT, Fofinhos 300 MT). Frontend em React + Vite (`frontend/`) e backend em FastAPI + SQLite (`backend/`).

Documentação (ler antes de alterar):
- @README.md: como arrancar o projecto, contas de demonstração, o que falta para produção
- @ARQUITETURA.md: estrutura, regra dos níveis, modelo de dados, API, fluxos
- @DESIGN.md: paleta, tipografia, componentes, pontos de quebra, voz

Regras a respeitar:
- A regra do nível é aplicada no servidor (`compatible_filter` em `backend/app/routers/discover.py`). Não confiar só no frontend.
- Os preços dos níveis vivem só em `backend/app/levels.py`.
- O design não usa cores intensas: usar sempre os tokens de `frontend/src/index.css`.
- Os textos visíveis são em português de Moçambique e tratam o utilizador por "tu".
- No Windows, arrancar o backend com `.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000`.
- Os ficheiros de documentação (`.md`) do projecto ficam nesta pasta `.claude/`.
