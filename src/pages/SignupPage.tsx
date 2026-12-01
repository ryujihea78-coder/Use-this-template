import { Link, Navigate } from "react-router";
import { AuthForm, useAuthActions, useSession } from "@/features/auth";
import { paths } from "@/shared/config/paths.ts";
import { Page } from "@/shared/ui";

/** /signup — 가입하면 바로 로그인된 채로 /me */
export function SignupPage() {
  const { user } = useSession();
  const { signUp, pending, error } = useAuthActions();

  if (user) return <Navigate to={paths.me.to()} replace />;

  return (
    <Page title="회원가입" className="mx-auto max-w-sm">
      <AuthForm mode="signup" pending={pending} error={error} onSubmit={(values) => void signUp(values)} />
      <p className="text-sm text-muted-foreground">
        이미 가입했으면{" "}
        <Link to={paths.login.to()} className="font-medium text-foreground underline">
          로그인
        </Link>
      </p>
    </Page>
  );
}
