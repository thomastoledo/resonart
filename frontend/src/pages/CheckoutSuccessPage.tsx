import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/Button";
import { LoadingBlock } from "@/components/LoadingBlock";
import { getCreditsSummary } from "@/features/billing/billing.api";

export function CheckoutSuccessPage() {
  const creditsQuery = useQuery({
    queryKey: ["billing", "credits", "success"],
    queryFn: getCreditsSummary
  });

  return (
    <div className="stack">
      <div className="eyebrow">Paiement</div>
      <h1 className="section-title">Retour de Checkout reçu.</h1>
      <p className="muted">
        Les crédits ne sont accordés qu&apos;après confirmation du webhook Stripe vérifié côté backend. Cette
        page n&apos;accorde rien à elle seule.
      </p>

      {creditsQuery.isPending ? <LoadingBlock label="Vérification du solde..." /> : null}
      {creditsQuery.data ? (
        <div className="panel">
          <h2>Solde actuel</h2>
          <p className="kpi-value">{creditsQuery.data.balance}</p>
        </div>
      ) : null}

      <div className="form-actions">
        <Link to="/billing">
          <Button>Retour aux crédits</Button>
        </Link>
        <Link to="/dashboard">
          <Button variant="secondary">Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
