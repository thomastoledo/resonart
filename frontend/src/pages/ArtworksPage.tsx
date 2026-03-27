import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { EmptyState } from "@/components/EmptyState";
import { LoadingBlock } from "@/components/LoadingBlock";
import { getDashboardArtworks } from "@/features/dashboard/dashboard.api";
import { formatDate, percent } from "@/lib/format";

export function ArtworksPage() {
  const artworksQuery = useQuery({
    queryKey: ["dashboard", "artworks"],
    queryFn: getDashboardArtworks
  });

  if (artworksQuery.isPending) {
    return <LoadingBlock label="Chargement des œuvres..." />;
  }

  if (artworksQuery.isError) {
    return <EmptyState title="Impossible de charger les œuvres">Réessayez dans un instant.</EmptyState>;
  }

  const artworks = artworksQuery.data ?? [];

  return (
    <div className="stack">
      <div className="inline-actions" style={{ justifyContent: "space-between" }}>
        <div>
          <div className="eyebrow">Œuvres</div>
          <h1 className="section-title">Gérer vos œuvres et leurs signaux de résonance.</h1>
        </div>
        <Link to="/artworks/new">
          <button className="button primary">Ajouter une œuvre</button>
        </Link>
      </div>

      {artworks.length === 0 ? (
        <EmptyState title="Aucune œuvre pour l’instant">
          Ajoutez votre première œuvre pour ouvrir une campagne publique.
        </EmptyState>
      ) : (
        <div className="panel table-wrap">
          <table>
            <thead>
              <tr>
                <th>Titre</th>
                <th>Interactions</th>
                <th>Retours</th>
                <th>Passes</th>
                <th>Taux de retour</th>
                <th>Statut</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {artworks.map((artwork) => (
                <tr key={artwork.id}>
                  <td>
                    <div>{artwork.title}</div>
                    <div className="muted">{formatDate(artwork.createdAt)}</div>
                  </td>
                  <td>{artwork.totalInteractions}</td>
                  <td>{artwork.feedbacks}</td>
                  <td>{artwork.skips}</td>
                  <td>{percent(artwork.feedbackRate)}</td>
                  <td>{artwork.isArchived ? "Archivée" : "Active"}</td>
                  <td>
                    <div className="inline-actions">
                      <Link to={`/artworks/${artwork.id}`}>Détail</Link>
                      <Link to={`/artworks/${artwork.id}/edit`}>Modifier</Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
