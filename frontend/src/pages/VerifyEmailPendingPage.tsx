import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/Button";
import { AuthLayout } from "@/components/AuthLayout";
import { resendVerification } from "@/features/auth/auth.api";
import { useAuthStore } from "@/store/auth-store";

export function VerifyEmailPendingPage() {
  const navigate = useNavigate();
  const artist = useAuthStore((state) => state.artist);

  useEffect(() => {
    if (artist?.emailVerifiedAt) {
      navigate("/dashboard", { replace: true });
    }
  }, [artist, navigate]);

  const mutation = useMutation({
    mutationFn: resendVerification
  });

  return (
    <AuthLayout
      title="Vérifiez votre email"
      subtitle="Votre dashboard complet s&apos;ouvrira dès que votre adresse aura été confirmée."
    >
      <div className="grid">
        <div className="panel">
          <p className="muted">
            Compte en attente de validation pour <strong>{artist?.email}</strong>.
          </p>
          <p className="muted">
            Nous envoyons un lien de confirmation. En local, vous pouvez le retrouver dans MailHog
            ou dans les logs du backend selon votre configuration email.
          </p>
        </div>

        {mutation.data ? <div className="status success">{mutation.data.message}</div> : null}

        <div className="form-actions">
          <Button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
            {mutation.isPending ? "Envoi..." : "Renvoyer l&apos;email de validation"}
          </Button>
          <Link to="/">
            <Button variant="secondary">Revenir à l&apos;accueil</Button>
          </Link>
        </div>

        {artist ? (
          <p className="muted">
            Votre page publique existera ici après validation : <Link to={`/c/${artist.slug}`}>/c/{artist.slug}</Link>
          </p>
        ) : null}
      </div>
    </AuthLayout>
  );
}
