import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { ApiError } from "@/api/client";
import { AuthLayout } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { InputField } from "@/components/Field";
import { registerArtist } from "@/features/auth/auth.api";
import { useAuthStore } from "@/store/auth-store";

export function RegisterPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const [form, setForm] = useState({ email: "", password: "" });

  const mutation = useMutation({
    mutationFn: registerArtist,
    onSuccess: (data) => {
      setSession(data.artist, data.accessToken);
      navigate("/verify-email-pending");
    }
  });

  return (
    <AuthLayout
      title="Créer un espace artiste"
      subtitle="Une fois votre email validé, vos premiers crédits seront activés."
    >
      <form
        className="grid"
        onSubmit={(event) => {
          event.preventDefault();
          mutation.mutate(form);
        }}
      >
        <InputField
          label="Email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={(event) => setForm((state) => ({ ...state, email: event.target.value }))}
          required
        />
        <InputField
          label="Mot de passe"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={(event) => setForm((state) => ({ ...state, password: event.target.value }))}
          hint="12 caractères minimum."
          required
        />
        {mutation.error ? (
          <div className="status error">
            {mutation.error instanceof ApiError ? mutation.error.message : "Une erreur est survenue."}
          </div>
        ) : null}
        <div className="form-actions">
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Création..." : "Créer mon compte"}
          </Button>
        </div>
      </form>
      <p className="muted">
        Déjà inscrit ? <Link to="/login">Se connecter</Link>
      </p>
    </AuthLayout>
  );
}
