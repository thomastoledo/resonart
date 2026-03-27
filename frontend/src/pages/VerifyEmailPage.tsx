import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AuthLayout } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { verifyEmail } from "@/features/auth/auth.api";
import { useAuthStore } from "@/store/auth-store";

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const updateArtist = useAuthStore((state) => state.updateArtist);

  const query = useQuery({
    queryKey: ["verify-email", token],
    enabled: Boolean(token),
    queryFn: async () => {
      const result = await verifyEmail(token!);
      updateArtist(result.artist);
      return result;
    }
  });

  return (
    <AuthLayout
      title="Validation d&apos;email"
      subtitle="Les crédits gratuits sont activés au moment où l&apos;adresse est confirmée."
    >
      {!token ? <div className="status error">Lien de validation manquant.</div> : null}
      {query.isPending ? <div className="panel muted">Validation en cours...</div> : null}
      {query.isError ? (
        <div className="status error">
          Le lien n&apos;est plus valide ou a expiré. Vous pouvez redemander un nouvel email depuis votre
          espace.
        </div>
      ) : null}
      {query.data ? (
        <div className="grid">
          <div className="status success">
            Adresse confirmée. {query.data.creditsGranted > 0 ? `${query.data.creditsGranted} crédits ont été ajoutés.` : "Aucun nouveau crédit n'était nécessaire."}
          </div>
          <div className="form-actions">
            <Link to="/dashboard">
              <Button>Ouvrir le dashboard</Button>
            </Link>
            <Link to="/login">
              <Button variant="secondary">Connexion</Button>
            </Link>
          </div>
        </div>
      ) : null}
    </AuthLayout>
  );
}
