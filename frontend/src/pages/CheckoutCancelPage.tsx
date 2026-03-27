import { Link } from "react-router-dom";
import { Button } from "@/components/Button";

export function CheckoutCancelPage() {
  return (
    <div className="panel empty-state">
      <div className="eyebrow">Paiement</div>
      <h1 className="section-title">Achat annulé</h1>
      <p className="muted">
        Aucun crédit n&apos;a été ajouté. Vous pouvez reprendre plus tard si vous le souhaitez.
      </p>
      <div className="form-actions" style={{ justifyContent: "center" }}>
        <Link to="/billing">
          <Button>Retour aux crédits</Button>
        </Link>
      </div>
    </div>
  );
}
