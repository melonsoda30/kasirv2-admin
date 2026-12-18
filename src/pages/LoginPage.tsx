import { Button } from "../components/ui/button";
import { useEffect, useState, type FormEvent } from "react";
import { BouncingDots } from "../components/ui/bouncing-dots";
import { ErrorToast } from "../components/ui/sonner";
import { useRouter, useSearch } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { paths } from "../routes";
import { loginDestination } from "../state/auth-redirect";
import { signIn } from "../state/auth-session";

export default function LoginPage() {
  console.log('GITHUB ACTION TEST')
  const router = useRouter();
  const search = useSearch({ from: paths.login });
  const [showPassword, setShowPassword] = useState(false);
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
  const accountMessage =
    search.reason === "password-changed"
      ? "Password berhasil diganti. Masuk kembali dengan password baru."
      : search.reason === "admin-updated"
        ? "Akun admin diperbarui. Silakan masuk kembali."
        : "";

  useEffect(() => {
    if (!accountMessage) return;
    const id = toast.success(accountMessage);
    return () => { toast.dismiss(id); };
  }, [accountMessage]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending) return;
    const fields = new FormData(event.currentTarget);
    const username = String(fields.get("username") ?? "").trim();
    const password = String(fields.get("password") ?? "");
    if (!username || !password) {
      reset();
      toast.error("Isi username dan kata sandi.", { id: "login-validation" });
      return;
    }

    fields.set("username", username);
    toast.dismiss("login-validation");
    mutate(fields);
  }

  return (
    <main className="grid min-h-svh place-items-center bg-slate-50 p-6">
      <section className="w-full max-w-sm rounded-2xl border border-slate-200/70 bg-white p-6" aria-labelledby="login-heading">
        <div className="mb-6 flex items-center gap-2">
          <span className="inline-grid size-8 place-items-center rounded-xl bg-blue-600 text-sm font-bold text-white" aria-hidden="true">L</span>
          <h1 id="login-heading" className="text-xl font-semibold tracking-tight text-slate-900">Masuk ke LicenseHub</h1>
        </div>
        <ErrorToast error={error ?? sessionMessage} />
        <span className="sr-only" role="status">{isPending && "Sedang masuk"}</span>
        <form
          className="grid gap-4"
          method="post"
          onSubmit={submit}
          aria-busy={isPending}
        >
          <label className="grid gap-2 font-medium" htmlFor="login-username">
            <span>
              Username{" "}
              <span className="text-red-600" aria-hidden="true">
                *
              </span>
            </span>
            <input
              className="h-10 rounded-xl border border-slate-200/80 bg-white px-4 font-normal focus-visible:outline-2 focus-visible:outline-blue-600"
              id="login-username"
              name="username"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              readOnly={isPending}
              required
            />
          </label>
          <div className="grid gap-2">
            <label className="font-medium" htmlFor="login-password">
              Kata sandi{" "}
              <span className="text-red-600" aria-hidden="true">
                *
              </span>
            </label>
            <div className="relative">
              <input
                className="h-10 w-full rounded-xl border border-slate-200/80 bg-white pr-10 pl-4 focus-visible:outline-2 focus-visible:outline-blue-600"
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
          <Button className="relative h-10" type="submit" disabled={isPending} aria-label={isPending ? "Sedang masuk" : undefined}>
            <span className={isPending ? "invisible" : undefined}>Masuk</span>
            {isPending && <BouncingDots className="absolute" />}
          </Button>
        </form>
      </section>
    </main>
  );
}
