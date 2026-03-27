import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { EmptyState } from "@/components/EmptyState";
import { LoadingBlock } from "@/components/LoadingBlock";
import { StatCard } from "@/components/StatCard";
import { getDashboardArtworkDetail } from "@/features/dashboard/dashboard.api";
import { formatDate, percent } from "@/lib/format";

export function ArtworkDetailPage() {
  const { id } = useParams();
  const detailQuery = useQuery({
    queryKey: ["dashboard", "artworks", id],
    queryFn: () => getDashboardArtworkDetail(id!),
    enabled: Boolean(id)
  });

  if (detailQuery.isPending) {
    return <LoadingBlock label="Chargement de l’analyse..." />;
  }

  if (detailQuery.isError || !detailQuery.data) {
    return <EmptyState title="Analyse indisponible">Impossible de charger cette œuvre.</EmptyState>;
  }

  const { artwork, analytics } = detailQuery.data;

  return (
    <div className="stack">
      <div className="inline-actions" style={{ justifyContent: "space-between" }}>
        <div>
          <div className="eyebrow">Détail d’œuvre</div>
          <h1 className="section-title">{artwork.title}</h1>
          <p className="muted">Créée le {formatDate(artwork.createdAt)}</p>
        </div>
        <div className="inline-actions">
          <Link to={`/artworks/${artwork.id}/edit`} className="badge">
            Modifier
          </Link>
          <Link to="/artworks" className="badge">
            Retour
          </Link>
        </div>
      </div>

      <section className="public-grid">
        <div className="panel">
          <img src={artwork.imageUrl} alt={artwork.title} className="artwork-visual" />
        </div>
        <div className="stack">
          <div className="grid stats">
            <StatCard label="Interactions" value={analytics.totalInteractions} />
            <StatCard label="Retours" value={analytics.feedbacks} />
            <StatCard label="Passes" value={analytics.skips} />
            <StatCard label="Taux de retour" value={percent(analytics.feedbackRate)} />
          </div>
          <div className="panel">
            <h2>Intention d’achat</h2>
            <p className="muted">Oui: {analytics.purchaseIntent.yes}</p>
            <p className="muted">Non: {analytics.purchaseIntent.maybe}</p>
            <p className="muted">Non précisée: {analytics.purchaseIntent.unspecified}</p>
          </div>
        </div>
      </section>

      {artwork.description ? (
        <section className="panel">
          <h2>Description</h2>
          <p className="muted">{artwork.description}</p>
        </section>
      ) : null}

      <section className="panel">
        <h2>Répartition des fourchettes de prix</h2>
        <div className="grid stats">
          {analytics.priceDistribution.map((item) => (
            <StatCard key={item.value} label={item.label} value={item.count} />
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>Retours textuels</h2>
        {analytics.textFeedbacks.length === 0 ? (
          <p className="muted">Aucun ressenti rédigé pour le moment.</p>
        ) : (
          <div className="stack">
            {analytics.textFeedbacks.map((feedback) => (
              <div key={feedback.id} className="panel" style={{ background: "rgba(255,250,245,0.45)" }}>
                <div className="muted">{formatDate(feedback.createdAt)}</div>
                <p>{feedback.text}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
