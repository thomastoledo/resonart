import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { ApiError } from "@/api/client";
import { AuthLayout } from "@/components/AuthLayout";
import { Button } from "@/components/Button";
import { InputField } from "@/components/Field";
import { loginArtist } from "@/features/auth/auth.api";
import { useAuthStore } from "@/store/auth-store";

export function LoginPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const [form, setForm] = useState({ email: "", password: "" });

  const mutation = useMutation({
    mutationFn: loginArtist,
    onSuccess: (data) => {
      setSession(data.artist, data.accessToken);
      navigate(data.artist.emailVerifiedAt ? "/dashboard" : "/verify-email-pending");
    }
  });

  return (
    <AuthLayout
      title="Connexion"
      subtitle="Retrouvez vos œuvres, vos sessions publiques et vos signaux de perception."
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
          autoComplete="current-password"
          value={form.password}
          onChange={(event) => setForm((state) => ({ ...state, password: event.target.value }))}
          required
        />
        {mutation.error ? (
          <div className="status error">
            {mutation.error instanceof ApiError ? mutation.error.message : "Une erreur est survenue."}
          </div>
        ) : null}
        <div className="form-actions">
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Connexion..." : "Se connecter"}
          </Button>
        </div>
      </form>
      <p className="muted">
        Pas encore de compte ? <Link to="/register">Créer un espace artiste</Link>
      </p>
    </AuthLayout>
  );
}
