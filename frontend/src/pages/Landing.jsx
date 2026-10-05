import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { LEVEL_META } from '../levels'

const TIERS = [
  { key: 'povao', price: 50, line: 'O amor do dia-a-dia, simples e verdadeiro.' },
  { key: 'aguenta', price: 100, line: 'Para quem já tem a vida mais ou menos organizada.' },
  { key: 'fofinhos', price: 300, line: 'O círculo mais exclusivo da magia.' },
]

export default function Landing() {
  return (
    <div className="landing">
      <header className="landing__top">
        <div className="brand">
          <span className="brand__mark"><Icon name="heart" size={18} filled /></span>
          <span className="brand__name">A Magia do Amor</span>
        </div>
        <Link to="/entrar" className="btn btn--ghost">Entrar</Link>
      </header>

      <section className="hero">
        <div className="hero__text">
          <p className="eyebrow"><Icon name="sparkle" size={14} /> Feito em Moçambique</p>
          <h1>
            Cada um com <em>o seu nível</em>,<br />cada nível com a sua magia.
          </h1>
          <p className="lead">
            Desliza, gosta e conversa com pessoas que estão no mesmo patamar que tu.
            Do Povão aos Fofinhos — aqui ninguém se perde no caminho.
          </p>
          <div className="hero__actions">
            <Link to="/registar" className="btn btn--primary">Começar a magia</Link>
            <Link to="/entrar" className="btn btn--ghost">Já tenho conta</Link>
          </div>
        </div>
        <div className="hero__art" aria-hidden="true">
          <div className="float-card float-card--back"><span>❀</span></div>
          <div className="float-card float-card--mid"><span>✿</span></div>
          <div className="float-card float-card--front">
            <div className="float-card__photo" />
            <div className="float-card__meta">
              <strong>Anabela, 24</strong>
              <small>Maputo · Povão</small>
            </div>
            <div className="float-card__heart"><Icon name="heart" size={20} filled /></div>
          </div>
        </div>
      </section>

      <section className="tiers">
        <h2>Três níveis, três mundos</h2>
        <p className="muted center">Só vês — e só te vêem — pessoas do teu nível.</p>
        <div className="tiers__grid">
          {TIERS.map((t) => (
            <article key={t.key} className={`tier tier--${LEVEL_META[t.key].tone}`}>
              <span className="tier__glyph">{LEVEL_META[t.key].glyph}</span>
              <h3>{LEVEL_META[t.key].name}</h3>
              <p className="tier__price">{t.price} <small>MT / mês</small></p>
              <p className="muted">{t.line}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="steps">
        {[
          ['Cria o perfil', 'Uma foto bonita e duas linhas sobre ti.'],
          ['Escolhe o nível', 'Paga por M-Pesa ou e-Mola e entra no teu círculo.'],
          ['Desliza e conversa', 'Quando os dois gostam, a magia acontece.'],
        ].map(([title, text], i) => (
          <div key={title} className="step">
            <span className="step__n">{i + 1}</span>
            <h4>{title}</h4>
            <p className="muted">{text}</p>
          </div>
        ))}
      </section>

      <footer className="landing__foot muted">© {new Date().getFullYear()} A Magia do Amor · Com carinho, de Maputo</footer>
    </div>
  )
}
