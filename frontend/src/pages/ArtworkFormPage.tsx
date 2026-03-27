import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "@/app/query-client";
import { Button } from "@/components/Button";
import { InputField, TextareaField } from "@/components/Field";
import { LoadingBlock } from "@/components/LoadingBlock";
import { createArtwork, getArtwork, updateArtwork } from "@/features/artworks/artworks.api";

type ArtworkFormPageProps = {
  mode: "create" | "edit";
};

export function ArtworkFormPage({ mode }: ArtworkFormPageProps) {
  const navigate = useNavigate();
  const params = useParams();
  const artworkId = params.id;
  const [form, setForm] = useState({
    title: "",
    imageUrl: "",
    description: "",
    isArchived: false
  });

  const artworkQuery = useQuery({
    queryKey: ["artworks", artworkId],
    queryFn: () => getArtwork(artworkId!),
    enabled: mode === "edit" && Boolean(artworkId)
  });

  useEffect(() => {
    if (artworkQuery.data) {
      setForm({
        title: artworkQuery.data.title,
        imageUrl: artworkQuery.data.imageUrl,
        description: artworkQuery.data.description ?? "",
        isArchived: artworkQuery.data.isArchived
      });
    }
  }, [artworkQuery.data]);

  const mutation = useMutation({
    mutationFn: async () => {
      if (mode === "create") {
        return createArtwork({
          title: form.title,
          imageUrl: form.imageUrl,
          description: form.description || null
        });
      }

      return updateArtwork(artworkId!, {
        title: form.title,
        imageUrl: form.imageUrl,
        description: form.description || null,
        isArchived: form.isArchived
      });
    },
    onSuccess: async (artwork) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["dashboard", "artworks"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard", "summary"] })
      ]);
      navigate(`/artworks/${artwork.id}`);
    }
  });

  if (mode === "edit" && artworkQuery.isPending) {
    return <LoadingBlock label="Chargement de l’œuvre..." />;
  }

  return (
    <div className="stack">
      <div>
        <div className="eyebrow">{mode === "create" ? "Nouvelle œuvre" : "Modifier l’œuvre"}</div>
        <h1 className="section-title">
          {mode === "create" ? "Ajouter une œuvre à votre campagne." : "Mettre à jour cette œuvre."}
        </h1>
      </div>

      <form
        className="panel grid"
        onSubmit={(event) => {
          event.preventDefault();
          mutation.mutate();
        }}
      >
        <InputField
          label="Titre"
          value={form.title}
          onChange={(event) => setForm((state) => ({ ...state, title: event.target.value }))}
          required
        />
        <InputField
          label="URL de l’image"
          value={form.imageUrl}
          onChange={(event) => setForm((state) => ({ ...state, imageUrl: event.target.value }))}
          hint="V1 sans upload: une URL image publique suffit."
          required
        />
        <TextareaField
          label="Description"
          value={form.description}
          onChange={(event) => setForm((state) => ({ ...state, description: event.target.value }))}
        />

        {mode === "edit" ? (
          <label className="field">
            <span>Statut</span>
            <select
              value={form.isArchived ? "archived" : "active"}
              onChange={(event) =>
                setForm((state) => ({ ...state, isArchived: event.target.value === "archived" }))
              }
            >
              <option value="active">Active</option>
              <option value="archived">Archivée</option>
            </select>
          </label>
        ) : null}

        <div className="form-actions">
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Enregistrement..." : mode === "create" ? "Créer l’œuvre" : "Enregistrer"}
          </Button>
          <Link to="/artworks">
            <Button type="button" variant="secondary">
              Retour
            </Button>
          </Link>
        </div>
      </form>
    </div>
  );
}
