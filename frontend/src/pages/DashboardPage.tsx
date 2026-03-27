import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { EmptyState } from "@/components/EmptyState";
import { LoadingBlock } from "@/components/LoadingBlock";
import { StatCard } from "@/components/StatCard";
import { getDashboardSummary } from "@/features/dashboard/dashboard.api";
import { formatCurrency, formatDate } from "@/lib/format";

export function DashboardPage() {
  const summaryQuery = useQuery({
    queryKey: ["dashboard", "summary"],
    queryFn: getDashboardSummary
  });

  if (summaryQuery.isPending) {
    return <LoadingBlock label="Chargement du dashboard..." />;
  }

  if (summaryQuery.isError || !summaryQuery.data) {
    return <EmptyState title="Dashboard indisponible">Impossible de charger vos données pour le moment.</EmptyState>;
  }

  const summary = summaryQuery.data;

  return (
    <div className="stack">
      <section>
        <div className="eyebrow">Tableau de bord</div>
        <h1 className="section-title">Un aperçu simple de la réception de votre travail.</h1>
      </section>

      <section className="grid stats">
        <StatCard label="Œuvres actives" value={summary.activeArtworks} />
        <StatCard label="Sessions publiques" value={summary.publicSessions} />
        <StatCard label="Retours" value={summary.feedbacks} />
        <StatCard label="Passes" value={summary.skips} />
        <StatCard label="Crédits restants" value={summary.creditsRemaining} tone="#6a4a3a" />
      </section>

      <section className="panel">
        <div className="inline-actions" style={{ justifyContent: "space-between" }}>
          <div>
            <h2>Historique des achats</h2>
            <p className="muted">La vérité de paiement provient du webhook Stripe vérifié côté backend.</p>
          </div>
          <Link to="/billing" className="badge">
            Gérer les crédits
          </Link>
        </div>

        {summary.purchaseHistory.length === 0 ? (
          <p className="muted">Aucun achat enregistré pour le moment.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Montant</th>
                  <th>Crédits</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {summary.purchaseHistory.map((purchase) => (
                  <tr key={purchase.id}>
                    <td>{formatDate(purchase.createdAt)}</td>
                    <td>{formatCurrency(purchase.amountCents, purchase.currency.toUpperCase())}</td>
                    <td>{purchase.creditsGranted}</td>
                    <td>{purchase.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
