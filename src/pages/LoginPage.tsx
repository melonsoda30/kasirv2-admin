import { useState, type FormEvent } from "react";
import { useRouter, useSearch } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff } from "lucide-react";
import { paths } from "../routes";
import { loginDestination } from "../state/auth-redirect";
import { signIn } from "../state/auth-session";
import "./LoginPage.css";

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const search = useSearch({ from: paths.login });
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState("");
  const { mutate, isPending, error, reset } = useMutation({
    mutationFn: signIn,
    networkMode: "always",
    gcTime: 0,
    onSuccess: () => {
      queryClient.clear();
      router.history.replace(loginDestination(search.redirect));
    },
  });
  const sessionMessage =
    search.reason === "unavailable"
      ? "Sesi tidak dapat diperiksa. Silakan coba masuk kembali."
      : search.reason === "expired"
        ? "Sesi berakhir. Silakan masuk kembali."
        : "";
  const message = validationError || error?.message || sessionMessage;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;
    const fields = new FormData(event.currentTarget);
    const username = String(fields.get("username") ?? "").trim();
    const password = String(fields.get("password") ?? "");
    if (!username || !password) {
      reset();
      setValidationError("Isi username dan kata sandi.");
      return;
    }

    fields.set("username", username);
    setValidationError("");
    mutate(fields);
  }

  return (
    <main className="login-page">
      <section className="card login-card" aria-labelledby="login-heading">
        {/* <div className="login-heading">
        <span className="brand-mark" aria-hidden="true">L</span>
        <h1 id="login-heading">Masuk ke LicenseHub</h1>
        <p className="muted">Gunakan akun admin untuk mengakses panel.</p>
      </div> */}
        <form
          className="login-form"
          method="post"
          onSubmit={submit}
          aria-busy={isPending}
        >
          <label htmlFor="login-username">
            Username
            <input
              id="login-username"
              name="username"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              readOnly={isPending}
              required
            />
          </label>
          <div className="login-password-field">
            <label htmlFor="login-password">Kata sandi</label>
            <div>
              <input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                readOnly={isPending}
                required
              />
              <button
                type="button"
                className="icon-button"
                aria-controls="login-password"
                aria-label={
                  showPassword
                    ? "Sembunyikan kata sandi"
                    : "Tampilkan kata sandi"
                }
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff size={18} aria-hidden="true" />
                ) : (
                  <Eye size={18} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
          {message && (
            <p className="login-error" role="alert">
              {message}
            </p>
          )}
          <button className="button primary" type="submit" disabled={isPending}>
            {isPending ? "Sedang masuk…" : "Masuk"}
          </button>
        </form>
      </section>
    </main>
  );
}
