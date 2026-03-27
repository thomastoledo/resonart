import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { LoadingBlock } from "@/components/LoadingBlock";
import { TextareaField } from "@/components/Field";
import {
  createPublicSession,
  getNextArtwork,
  submitPublicInteraction
} from "@/features/public-campaign/public-campaign.api";

const priceOptions = [
  { value: "", label: "Sans indication" },
  { value: "UNDER_500", label: "Moins de 500 EUR" },
  { value: "BETWEEN_500_1500", label: "500 EUR à 1 500 EUR" },
  { value: "BETWEEN_1500_5000", label: "1 500 EUR à 5 000 EUR" },
  { value: "ABOVE_5000", label: "Plus de 5 000 EUR" }
] as const;

const toPriceRange = (value: string) => {
  if (!value) {
    return null;
  }

  return value as "UNDER_500" | "BETWEEN_500_1500" | "BETWEEN_1500_5000" | "ABOVE_5000";
};

export function PublicCampaignPage() {
  const { slug } = useParams();
  const queryClient = useQueryClient();
  const [sessionReady, setSessionReady] = useState(false);
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [text, setText] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [purchaseIntent, setPurchaseIntent] = useState(false);

  useEffect(() => {
    if (!slug) {
      return;
    }

    let cancelled = false;
    createPublicSession(slug)
      .then(() => {
        if (!cancelled) {
          setSessionReady(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSessionReady(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const nextArtworkQuery = useQuery({
    queryKey: ["public", slug, "next-artwork"],
    enabled: Boolean(slug) && sessionReady,
    queryFn: () => getNextArtwork(slug!)
  });

  const submitMutation = useMutation({
    mutationFn: (payload: Parameters<typeof submitPublicInteraction>[1]) =>
      submitPublicInteraction(slug!, payload),
    onSuccess: async () => {
      setShowFeedbackForm(false);
      setText("");
      setPriceRange("");
      setPurchaseIntent(false);
      await queryClient.invalidateQueries({ queryKey: ["public", slug, "next-artwork"] });
    }
  });

  const artwork = nextArtworkQuery.data?.artwork ?? null;
  const isReady = nextArtworkQuery.data?.status === "READY" && artwork;
  const isComplete = nextArtworkQuery.data?.status === "COMPLETE";
  const isSuspended = nextArtworkQuery.data?.status === "SUSPENDED";
  const isPending = !sessionReady || nextArtworkQuery.isPending;

  const intro = useMemo(
    () => (
      <header className="topbar">
        <div className="container topbar-inner">
          <Link to="/" className="brand">
            Resonart
          </Link>
          <div className="badge">Parcours public</div>
        </div>
      </header>
    ),
    []
  );

  if (!slug) {
    return (
      <div className="app-shell">
        {intro}
        <main className="container public-shell">
          <EmptyState title="Campagne introuvable">Le lien semble incomplet.</EmptyState>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      {intro}
      <main className="container public-shell">
        {isPending ? <LoadingBlock label="Préparation du parcours..." /> : null}

        {isComplete ? (
          <EmptyState title="Merci pour votre visite">
            Ce parcours est terminé pour cette session. Chaque passe et chaque retour a sa valeur.
          </EmptyState>
        ) : null}

        {isSuspended ? (
          <EmptyState title="Campagne momentanément suspendue">
            Cette campagne publique est en pause le temps que de nouveaux crédits soient disponibles.
          </EmptyState>
        ) : null}

        {isReady ? (
          <div className="public-grid">
            <section className="artwork-card">
              <img src={artwork.imageUrl} alt={artwork.title} className="artwork-visual" />
            </section>

            <section className="stack">
              <div className="panel">
                <div className="eyebrow">Une œuvre à la fois</div>
                <h1 className="section-title">{artwork.title}</h1>
                <p className="muted">
                  {artwork.description ?? "Prenez un moment. Si quelque chose résonne, vous pouvez le formuler."}
                </p>

                {!showFeedbackForm ? (
                  <div className="form-actions">
                    <Button onClick={() => setShowFeedbackForm(true)}>
                      Cette œuvre me parle
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() =>
                        submitMutation.mutate({
                          artworkId: artwork.id,
                          interactionType: "SKIP"
                        })
                      }
                      disabled={submitMutation.isPending}
                    >
                      Je passe
                    </Button>
                  </div>
                ) : (
                  <form
                    className="grid"
                    onSubmit={(event) => {
                      event.preventDefault();
                      submitMutation.mutate({
                        artworkId: artwork.id,
                        interactionType: "FEEDBACK",
                        text,
                        priceRange: toPriceRange(priceRange),
                        purchaseIntent
                      });
                    }}
                  >
                    <TextareaField
                      label="Qu’est-ce que cette œuvre vous évoque ?"
                      value={text}
                      onChange={(event) => setText(event.target.value)}
                      required
                    />
                    <label className="field">
                      <span>Fourchette de prix éventuelle</span>
                      <select value={priceRange} onChange={(event) => setPriceRange(event.target.value)}>
                        {priceOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      <span>
                        <input
                          type="checkbox"
                          checked={purchaseIntent}
                          onChange={(event) => setPurchaseIntent(event.target.checked)}
                          style={{ marginRight: "0.6rem" }}
                        />
                        Je pourrais envisager de l&apos;acheter
                      </span>
                    </label>
                    <div className="form-actions">
                      <Button type="submit" disabled={submitMutation.isPending || text.trim().length === 0}>
                        {submitMutation.isPending ? "Envoi..." : "Envoyer ce ressenti"}
                      </Button>
                      <Button type="button" variant="ghost" onClick={() => setShowFeedbackForm(false)}>
                        Revenir
                      </Button>
                    </div>
                  </form>
                )}
              </div>

              <div className="panel">
                <p className="muted">
                  Ici, il n&apos;y a ni note, ni classement. Un passage est une donnée valide, au même titre
                  qu&apos;un retour rédigé.
                </p>
              </div>
            </section>
          </div>
        ) : null}
      </main>
    </div>
  );
}
