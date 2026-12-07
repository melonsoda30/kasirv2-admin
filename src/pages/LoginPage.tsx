import { Button } from "../components/ui/button";
import { useState, type FormEvent } from "react";
import { Skeleton } from "../components/ui/skeleton";
import { useRouter, useSearch } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { Eye, EyeOff } from "lucide-react";
import { paths } from "../routes";
import { loginDestination } from "../state/auth-redirect";
import { signIn } from "../state/auth-session";

export default function LoginPage() {
  const router = useRouter();
  const search = useSearch({ from: paths.login });
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState("");
  const { mutate, isPending, error, reset } = useMutation({
    mutationFn: signIn,
    networkMode: "always",
    gcTime: 0,
    onSuccess: () => {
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
    <main className="grid min-h-svh place-items-center bg-slate-50 p-5">
      <section className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-sm" aria-labelledby="login-heading">
        <h1 id="login-heading" className="mb-5 text-xl font-semibold">Masuk ke LicenseHub</h1>
        <span className="sr-only" role="status">{isPending && "Sedang masuk"}</span>
        <form
          className="grid gap-4"
          method="post"
          onSubmit={submit}
          aria-busy={isPending}
        >
          <label className="grid gap-1.5 font-medium" htmlFor="login-username">
            Username
            <input
              className="h-10 rounded-md border border-slate-300 px-3 font-normal focus-visible:outline-2 focus-visible:outline-blue-600"
              id="login-username"
              name="username"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              readOnly={isPending}
              required
            />
          </label>
          <div className="grid gap-1.5">
            <label className="font-medium" htmlFor="login-password">Kata sandi</label>
            <div className="relative">
              <input
                className="h-10 w-full rounded-md border border-slate-300 pr-11 pl-3 focus-visible:outline-2 focus-visible:outline-blue-600"
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                readOnly={isPending}
                required
              />
              <Button
                type="button"
                variant="ghost" size="icon" className="absolute top-0.5 right-0.5"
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
              </Button>
            </div>
          </div>
          {message && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {message}
            </p>
          )}
          <Button className="h-10" type="submit" disabled={isPending} aria-label={isPending ? "Sedang masuk" : undefined}>
            {isPending ? <Skeleton className="h-4 w-14 bg-current opacity-40" /> : "Masuk"}
          </Button>
        </form>
      </section>
    </main>
  );
}
