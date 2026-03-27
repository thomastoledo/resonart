import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { LoadingBlock } from "@/components/LoadingBlock";
import { createCheckoutSession, getCreditsSummary } from "@/features/billing/billing.api";
import { formatCurrency, formatDate } from "@/lib/format";

export function BillingPage() {
  const creditsQuery = useQuery({
    queryKey: ["billing", "credits"],
    queryFn: getCreditsSummary
  });

  if (creditsQuery.isPending) {
    return <LoadingBlock label="Chargement des crédits..." />;
  }

  if (creditsQuery.isError || !creditsQuery.data) {
    return <EmptyState title="Crédits indisponibles">Impossible de charger la facturation.</EmptyState>;
  }

  const handleCheckout = async () => {
    const session = await createCheckoutSession();
    if (session.checkoutUrl) {
      window.location.href = session.checkoutUrl;
    }
  };

  return (
    <div className="stack">
      <div>
        <div className="eyebrow">Crédits</div>
        <h1 className="section-title">Un usage traçable, sans compteur opaque.</h1>
        <p className="muted">
          Une interaction correspond à un passage ou à un retour complété. Le solde provient du ledger, pas
          d&apos;un entier mutable.
        </p>
      </div>

      <section className="grid stats">
        <div className="panel">
          <div className="muted">Solde actuel</div>
          <div className="kpi-value">{creditsQuery.data.balance}</div>
        </div>
        <div className="panel">
          <div className="muted">Pack V1</div>
          <div className="kpi-value">{creditsQuery.data.packCredits} crédits</div>
          <p className="muted">{formatCurrency(creditsQuery.data.packAmountCents)}</p>
        </div>
        <div className="panel">
          <div className="muted">Achat</div>
          <Button onClick={handleCheckout}>Acheter un pack</Button>
        </div>
      </section>

      <section className="panel">
        <h2>Historique des achats</h2>
        {creditsQuery.data.purchases.length === 0 ? (
          <p className="muted">Aucun achat pour le moment.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Statut</th>
                  <th>Montant</th>
                  <th>Crédits</th>
                </tr>
              </thead>
              <tbody>
                {creditsQuery.data.purchases.map((purchase) => (
                  <tr key={purchase.id}>
                    <td>{formatDate(purchase.createdAt)}</td>
                    <td>{purchase.status}</td>
                    <td>{formatCurrency(purchase.amountCents, purchase.currency.toUpperCase())}</td>
                    <td>{purchase.creditsGranted}</td>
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
