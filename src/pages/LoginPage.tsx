import { Link, Navigate, useLocation } from "react-router";
import { AuthForm, useAuthActions, useSession } from "@/features/auth";
import { paths } from "@/shared/config/paths.ts";
import { Page } from "@/shared/ui";

/** /login — 로그인하면 원래 가려던 곳(없으면 /me)으로 */
export function LoginPage() {
  const { user } = useSession();
  const { signIn, pending, error } = useAuthActions();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? paths.me.to();

  if (user) return <Navigate to={from} replace />;

  return (
    <Page title="로그인" className="mx-auto max-w-sm">
      <AuthForm
        mode="login"
        pending={pending}
        error={error}
        onSubmit={({ email, password }) => void signIn({ email, password })}
      />
      <p className="text-sm text-muted-foreground">
        처음이면{" "}
        <Link to={paths.signup.to()} className="font-medium text-foreground underline">
          회원가입
        </Link>
      </p>
    </Page>
  );
}
