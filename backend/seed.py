"""Popula a base de dados com perfis de demonstração.

Uso:  python seed.py
Contas de teste (palavra-passe: magia123):
  povao@demo.mz   (Povão)
  aguenta@demo.mz (Que se Aguenta)
  fofinhos@demo.mz (Fofinhos)
"""
import random
from datetime import timedelta

from app.database import Base, SessionLocal, engine
from app.models import Match, Message, Payment, Swipe, User, now_utc
from app.security import hash_password

PROFILES = {
    "povao": [
        ("Anabela", 24, "F", "Maputo", "Adoro matapa da minha avó e passeios na Costa do Sol ao fim da tarde."),
        ("Celso", 27, "M", "Matola", "Mecânico de dia, DJ de quintal à noite. Marrabenta no coração."),
        ("Lurdes", 22, "F", "Maputo", "Estudante de enfermagem. Procuro alguém que goste de rir alto."),
        ("Dércio", 29, "M", "Maputo", "Vendo no Xipamanine. Trabalhador, honesto e bom cozinheiro."),
        ("Neusa", 26, "F", "Beira", "Gosto de chapas cheios de música e conversas sem fim."),
        ("Hélder", 25, "M", "Matola", "Jogador de futebol de bairro. Benfica até morrer."),
        ("Shirley", 23, "F", "Maputo", "Cabeleireira. Faço tranças e faço-te sorrir."),
        ("Arsénio", 26, "M", "Maputo", "Taxista de mota. Conheço todos os atalhos, inclusive para o teu coração."),
        ("Elton", 24, "M", "Xai-Xai", "Adoro peixe grelhado e futebol na praia."),
        ("Zaida", 25, "F", "Matola", "Vendedora de capulanas. Cores, alegria e boa disposição."),
    ],
    "aguenta": [
        ("Yolanda", 28, "F", "Maputo", "Contabilista. Gosto de planear, mas também de surpresas."),
        ("Edson", 31, "M", "Maputo", "Engenheiro civil. Fim-de-semana é praia em Bilene."),
        ("Cláudia", 27, "F", "Nampula", "Professora de inglês. Livros, café e boa conversa."),
        ("Nelson", 30, "M", "Matola", "Tenho o meu carrinho e o meu negócio. Falta só tu."),
        ("Telma", 29, "F", "Maputo", "Trabalho num banco. Adoro dançar kizomba."),
        ("Ivan", 33, "M", "Beira", "Pescador desportivo e pai de um cão muito simpático."),
        ("Sónia", 26, "F", "Maputo", "Designer. Procuro alguém com bom gosto musical."),
        ("Frederico", 29, "M", "Maputo", "Professor universitário. Gosto de debates e de dançar pandza."),
        ("Abel", 32, "M", "Inhambane", "Tenho uma pequena pousada. Convido-te para ver o mar em Tofo."),
        ("Marta", 30, "F", "Matola", "Enfermeira. Cuido de todos, agora quero quem cuide de mim."),
    ],
    "fofinhos": [
        ("Valentina", 30, "F", "Maputo", "Empresária. Jantares no Polana e viagens de última hora."),
        ("Rafael", 35, "M", "Maputo", "Advogado. Vinho tinto, jazz e pôr-do-sol na Ponta do Ouro."),
        ("Mirela", 28, "F", "Maputo", "Médica. Ocupada, mas sempre com tempo para o que importa."),
        ("Leonel", 38, "M", "Maputo", "Investidor. Gosto de golfe, arte e pessoas genuínas."),
        ("Kátia", 32, "F", "Vilankulo", "Tenho um lodge no arquipélago. O mar é a minha casa."),
        ("Gerson", 34, "M", "Matola", "Piloto. Já vi o mundo, agora quero ver-te a ti."),
        ("Denise", 29, "F", "Maputo", "Arquitecta. Linhas limpas, coração quente."),
        ("Tiago", 33, "M", "Maputo", "Consultor. Ténis ao domingo e jantares longos."),
        ("Samuel", 36, "M", "Maputo", "Cirurgião. Mãos firmes, coração mole."),
        ("Larissa", 27, "F", "Maputo", "Influencer de moda. Por trás das fotos, uma rapariga simples."),
    ],
}

DEMO = [
    ("povao", "Joana", 25, "F", "M", "povao@demo.mz"),
    ("aguenta", "Mauro", 30, "M", "F", "aguenta@demo.mz"),
    ("fofinhos", "Beatriz", 31, "F", "M", "fofinhos@demo.mz"),
]


def run():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    pwd = hash_password("magia123")
    expires = now_utc() + timedelta(days=30)
    prices = {"povao": 50, "aguenta": 100, "fofinhos": 300}

    by_level: dict[str, list[User]] = {}
    for level, people in PROFILES.items():
        for i, (name, age, gender, city, bio) in enumerate(people):
            u = User(
                name=name, email=f"{name.lower()}.{level}@demo.mz", password_hash=pwd, age=age,
                gender=gender, interested_in="F" if gender == "M" else "M", city=city, bio=bio,
                level=level, level_expires_at=expires,
            )
            db.add(u)
            by_level.setdefault(level, []).append(u)
    db.flush()

    for level, name, age, gender, interest, email in DEMO:
        demo = User(
            name=name, email=email, password_hash=pwd, age=age, gender=gender, interested_in=interest,
            city="Maputo", bio="Conta de demonstração d'A Magia do Amor.", level=level, level_expires_at=expires,
        )
        db.add(demo)
        db.flush()
        db.add(Payment(user_id=demo.id, level=level, amount=prices[level], method="mpesa",
                       phone="841234567", reference=f"MDADEMO{demo.id:04d}"))

        candidates = [u for u in by_level[level] if u.gender == interest]
        random.shuffle(candidates)
        # Os dois primeiros já deram like: o demo só precisa de dar like para ter match.
        for admirer in candidates[:2]:
            db.add(Swipe(from_id=admirer.id, to_id=demo.id, liked=True))
        # Um match já existente com conversa.
        partner = candidates[2]
        db.add(Swipe(from_id=partner.id, to_id=demo.id, liked=True))
        db.add(Swipe(from_id=demo.id, to_id=partner.id, liked=True))
        a, b = sorted((demo.id, partner.id))
        match = Match(user_a=a, user_b=b, level=level)
        db.add(match)
        db.flush()
        db.add(Message(match_id=match.id, sender_id=partner.id, body=f"Olá {name}! Vi o teu perfil, tudo bem?"))

    db.commit()
    db.close()
    print("Base de dados pronta. Contas demo: povao@demo.mz, aguenta@demo.mz, fofinhos@demo.mz (magia123)")


if __name__ == "__main__":
    run()
