import { Link } from "react-router-dom";
import { Button } from "@/components/Button";

export function LandingPage() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="container topbar-inner">
          <Link to="/" className="brand">
            Resonart
          </Link>
          <div className="inline-actions">
            <Link to="/login" className="nav-link">
              Connexion
            </Link>
            <Link to="/register">
              <Button>Créer un espace artiste</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container hero">
        <section className="hero-card">
          <div className="eyebrow">Mesurer la résonance, pas la performance</div>
          <h1 className="display">Une lecture plus sensible de la réception de vos œuvres.</h1>
          <p className="lead">
            Resonart propose une expérience publique sobre, une œuvre à la fois. Le visiteur peut
            laisser un ressenti s&apos;il se sent touché, ou simplement passer. L&apos;artiste obtient des
            signaux clairs, qualitatifs et quantitatifs, sans likes publics, sans commentaires
            visibles, sans hiérarchie agressive.
          </p>
          <div className="hero-actions">
            <Link to="/register">
              <Button>Commencer</Button>
            </Link>
            <Link to="/c/atelier-demo">
              <Button variant="secondary">Voir une campagne de démonstration</Button>
            </Link>
          </div>
          <p className="footer-note">
            100 interactions offertes après validation d&apos;email, puis packs de 500 crédits à 5 EUR.
          </p>
        </section>

        <section className="stack">
          <div className="panel">
            <h2>Ce que la V1 fait</h2>
            <p className="muted">
              Authentification solide, validation d&apos;email, campagnes publiques anonymes, ledger de
              crédits traçable, Stripe Checkout, analytics sobres et utiles.
            </p>
          </div>
          <div className="panel">
            <h2>Ce qu&apos;elle évite</h2>
            <p className="muted">
              Pas de notation publique. Pas de commentaires publics. Pas de marketplace. Pas de
              gamification. Les données servent à comprendre une réception, pas à fabriquer un
              classement.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
