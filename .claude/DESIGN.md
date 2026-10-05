# Design — A Magia do Amor

**Princípio:** é um site romântico, calmo e elegante, **sem cores intensas**. Usa tons pastel quentes (creme, rosa-velho, verde-salva e areia), letras serifadas para dar emoção e muito espaço em branco. Todo o estilo está num só ficheiro, `frontend/src/index.css`, organizado por secções.

## Cores (tokens em `:root`)

| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#f7f1ec` | fundo da página (com gradientes radiais rosa e salva) |
| `--bg-deep` | `#f0e7e0` | fundos secundários, `code`, botão de fechar |
| `--surface` | `#fffbf8` | cartões, modais |
| `--ink` | `#3d3431` | texto principal |
| `--ink-soft` | `#5e524d` | rótulos, texto secundário forte |
| `--muted` | `#8d807a` | texto de apoio |
| `--line` | `#ebe0d9` | bordas |
| `--rose` / `-deep` / `-soft` | `#c09089` / `#a5766f` / `#f3e4df` | cor principal: botões, likes, links, nível **Fofinhos** |
| `--sage` / `-deep` / `-soft` | `#9fae97` / `#75876c` / `#e6ebe1` | nível **Povão**, estados de sucesso, “Gosto” |
| `--sand` / `-deep` / `-soft` | `#c6ad86` / `#9a8361` / `#f2e9da` | nível **Que se Aguenta** |

Regras:
- A cor principal é **sempre** `--rose`, e só para uma acção por ecrã.
- Os erros usam um tom terroso (`#a35a52` sobre `#f8e6e2`), nunca vermelho vivo.
- Os avatares sem foto usam 5 gradientes pastel, escolhidos por `id % 5` (`components/Avatar.jsx`), com a inicial em Fraunces itálico.

## Tipografia

- **Fraunces** (serifada, Google Fonts): títulos, preços, nome da marca (itálico), inicial dos avatares e o carimbo “Gosto/Passo”. Peso 400; a ênfase faz-se com *itálico* e a cor `--rose-deep`.
- **DM Sans**: corpo de texto, botões e formulários. Pesos 400, 500 e 600.
- **Escala:** os títulos de página usam `clamp(1.9rem, 4vw, 2.6rem)` e o título principal da landing usa `clamp(2.3rem, 5.4vw, 4rem)`.
- O texto *eyebrow* vai em maiúsculas, com 0,75rem, espaçamento 0,14em e cor `--rose-deep`.

## Forma, sombra, movimento

- **Raios:** `--radius` 22px para cartões, `--radius-sm` 14px para inputs, 28px para modais e cartões de swipe, e pílula (999px) para botões e distintivos.
- **Sombras:** suaves e de tom castanho, nunca pretas. `--shadow` para cartões e `--shadow-lg` para elementos que flutuam.
- **Movimento:** transições de 0,2–0,35 s com `cubic-bezier(.2,.8,.2,1)`. Os modais entram com fade + rise, o cartão da landing flutua (`bob`) e o coração do match pulsa.

## Níveis — identidade visual

| Nível | Tom | Símbolo |
|---|---|---|
| Povão | salva | ✿ |
| Que se Aguenta | areia | ❀ |
| Fofinhos | rosa | ✧ + fita “Exclusivo” |

A identidade está definida em `src/levels.js` (`LEVEL_META`) e é usada em `LevelBadge` (`.badge--sage|sand|rose`) e nos cartões `.level--*` e `.tier--*`, que têm um gradiente do tom suave para `--surface`.

## Componentes

- **Botões:**
  - `.btn--primary` é rosa e cheio;
  - `.btn--ghost` é transparente com borda;
  - `.btn--soft` usa fundo rosa suave;
  - os modificadores `--block` e `--small` mudam a largura e o tamanho.
- **Botões redondos:** `.round-btn--pass` (62px, neutro), `--like` (74px, rosa) e `--send`.
- **Escolha:** `.choice` é um grupo de opções exclusivas (género, interesse); a opção activa fica em rosa suave.
- **Cartão de swipe:**
  - Mostra a foto a toda a altura, com um gradiente escuro suave na parte de baixo e nome, idade, cidade e bio a branco.
  - Os carimbos são inclinados: “Gosto” em salva à esquerda e “Passo” em rosa à direita.
  - A opacidade dos carimbos segue o arrasto.
- **Modal:** fundo `rgba(61,52,49,.32)` com blur e caixa até 420px. Tem altura máxima e scroll interno.
- **Bolhas de chat:** as próprias são rosas à direita; as dos outros são `--surface` com borda. Mensagens seguidas do mesmo autor ficam agrupadas.

## Responsividade

Usa uma abordagem desktop-first com estes pontos de quebra:

| Media query | O que muda |
|---|---|
| `max-width: 960px` | o menu de cima esconde o distintivo de nível e os links ficam mais compactos |
| `max-width: 860px` | o hero passa a uma coluna e a centrado; os níveis ficam numa coluna (máx. 480px) |
| `max-width: 720px` | **modo telemóvel**: a barra de navegação passa para baixo (`--tab-h` 66px, com safe-area); tiers e passos ficam numa coluna; o perfil fica centrado |
| `max-width: 400px` | esconde o título do Descobrir, põe os CTAs a toda a largura e reduz a arte do hero |
| `max-height: 640px` + `max-width: 720px` | botões de swipe mais pequenos e cartão mais baixo |
| `max-height: 520px` + `landscape` | telemóvel deitado: cartão 3:4 à esquerda, botões na vertical à direita, sem bio |
| `min-width: 721px` + `min-height: 1000px` | tablet alto: cartão de swipe maior (720px) |
| `hover: none` | esconde a dica das setas do teclado |

Regras:
- As alturas de ecrã inteiro usam `100dvh`, com `100vh` como alternativa, por causa da barra de endereço dos browsers móveis.
- Com `position: fixed` dentro de `.nav`, **não** se pode usar `backdrop-filter` no `.nav` em telemóvel: isso prende a barra de baixo dentro do cabeçalho.
- Não pode haver scroll horizontal. Verificar a 320, 375, 414, 667×375, 768, 900 e 1024 px.

## Voz e linguagem

- Português de Moçambique, a tratar o utilizador por **tu**: “Escolhe o teu nível”, “Regista-te”, “Desliza”. As mensagens de erro da API seguem o mesmo tom.
- Usar o vocabulário local: “palavra-passe” (não “senha”), “telemóvel”, “MT”, M-Pesa/e-Mola, Maputo/Matola.
- O tom é caloroso e leve, com a metáfora da “magia”: “Aconteceu a magia”, “É um match!”, “A magia não pára”.
