"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Code2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { InlineAlert } from "@/components/ui/inline-alert";
import { authClient } from "@/lib/auth/auth-client";
import { safeRedirectPath } from "@/lib/utils";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
} from "@/lib/validation";

function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return <InlineAlert message={message} />;
}

function PasswordInput({
  id,
  autoComplete,
  registration,
  placeholder = "••••••••",
}: {
  id: string;
  autoComplete: string;
  registration: ReturnType<ReturnType<typeof useForm>["register"]>;
  placeholder?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="input pr-9"
        {...registration}
      />
      <button
        type="button"
        onClick={() => setVisible((value) => !value)}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center text-[#666] transition-colors hover:text-white"
      >
        {visible ? <EyeOff size={14} /> : <Eye size={14} />}
      </button>
    </div>
  );
}

export function SignInForm({
  githubEnabled,
  next,
  notice,
}: {
  githubEnabled: boolean;
  next: string;
  notice?: string;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(notice ?? null);
  const [githubPending, setGithubPending] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: z.infer<typeof signInSchema>) {
    setError(null);
    const result = await authClient.signIn.email({
      email: values.email,
      password: values.password,
      callbackURL: safeRedirectPath(next),
    });
    if (result.error) {
      setError(result.error.message ?? "Could not sign in with those credentials.");
      return;
    }
    toast.success("Signed in.");
    router.push(safeRedirectPath(next));
    router.refresh();
  }

  return (
    <div>
      <p className="eyebrow mb-3">Welcome back</p>
      <h1 className="h2">Sign in to Monarch</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-muted">
        Pick up your roadmaps, bookmarks, and collections.
      </p>

      <div className="mt-6 space-y-4">
        {githubEnabled ? (
          <>
            <button
              type="button"
              disabled={githubPending}
              className="btn w-full justify-center"
              onClick={async () => {
                setError(null);
                setGithubPending(true);
                const result = await authClient.signIn.social({
                  provider: "github",
                  callbackURL: safeRedirectPath(next),
                });
                if (result?.error) {
                  setGithubPending(false);
                  setError(result.error.message ?? "GitHub sign-in failed.");
                }
              }}
            >
              <Code2 size={15} /> {githubPending ? "Opening GitHub…" : "Continue with GitHub"}
            </button>
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.14em] text-[#555]">
              <span className="h-px flex-1 bg-line" /> or email{" "}
              <span className="h-px flex-1 bg-line" />
            </div>
          </>
        ) : null}

        <FormError message={error} />

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5" noValidate>
          <div>
            <label htmlFor="email" className="label">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="input"
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
            {errors.email ? <p className="field-error">{errors.email.message}</p> : null}
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="label">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="mb-1.5 text-[11px] text-muted transition-colors hover:text-white"
              >
                Forgot?
              </Link>
            </div>
            <PasswordInput
              id="password"
              autoComplete="current-password"
              registration={register("password")}
            />
            {errors.password ? (
              <p className="field-error">{errors.password.message}</p>
            ) : null}
          </div>
          <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full">
            {isSubmitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>

      <p className="mt-6 text-center text-[12px] text-muted">
        New here?{" "}
        <Link
          href={`/sign-up${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="text-white underline decoration-[#555] underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

export function SignUpForm({ next }: { next: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof signUpSchema>>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  async function onSubmit(values: z.infer<typeof signUpSchema>) {
    setError(null);
    const result = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      callbackURL: safeRedirectPath(next),
    });
    if (result.error) {
      setError(result.error.message ?? "Could not create that account.");
      return;
    }
    toast.success("Account created.");
    router.push(safeRedirectPath(next));
    router.refresh();
  }

  return (
    <div>
      <p className="eyebrow mb-3">Join Monarch</p>
      <h1 className="h2">Create an account</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-muted">
        Free. Accounts exist to save bookmarks, collections, and progress.
      </p>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-3.5" noValidate>
        <FormError message={error} />
        <div>
          <label htmlFor="name" className="label">
            Name
          </label>
          <input
            id="name"
            autoComplete="name"
            placeholder="Your name"
            className="input"
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />
          {errors.name ? <p className="field-error">{errors.name.message}</p> : null}
        </div>
        <div>
          <label htmlFor="email" className="label">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="input"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          {errors.email ? <p className="field-error">{errors.email.message}</p> : null}
        </div>
        <div>
          <label htmlFor="password" className="label">
            Password
          </label>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            registration={register("password")}
          />
          {errors.password ? (
            <p className="field-error">{errors.password.message}</p>
          ) : null}
          <p className="hint mt-1">At least 8 characters.</p>
        </div>
        <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full">
          {isSubmitting ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="mt-6 text-center text-[12px] text-muted">
        Already have an account?{" "}
        <Link
          href={`/sign-in${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`}
          className="text-white underline decoration-[#555] underline-offset-4"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export function ForgotPasswordForm() {
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof forgotPasswordSchema>>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  if (sent) {
    return (
      <div>
        <p className="eyebrow mb-3">Check your inbox</p>
        <h1 className="h2">Reset link sent</h1>
        <p className="mt-3 text-[13px] leading-relaxed text-muted">
          If an account exists for that address, a password reset link is on its
          way. The link expires in one hour. Check spam if it does not arrive.
        </p>
        <Link href="/sign-in" className="btn mt-6 w-full">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <div>
      <p className="eyebrow mb-3">Account recovery</p>
      <h1 className="h2">Reset your password</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-muted">
        Enter the email on your account. We will send a one-hour reset link if it
        exists.
      </p>
      <form
        className="mt-6 space-y-3.5"
        noValidate
        onSubmit={handleSubmit(async (values) => {
          setError(null);
          const result = await authClient.requestPasswordReset({
            email: values.email,
            redirectTo: `${window.location.origin}/reset-password`,
          });
          if (result.error) {
            setError(result.error.message ?? "Could not request a reset link.");
            return;
          }
          setSent(true);
        })}
      >
        <FormError message={error} />
        <div>
          <label htmlFor="email" className="label">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className="input"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          {errors.email ? <p className="field-error">{errors.email.message}</p> : null}
        </div>
        <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full">
          {isSubmitting ? "Sending…" : "Send reset link"}
        </button>
      </form>
      <p className="mt-6 text-center text-[12px] text-muted">
        <Link href="/sign-in" className="text-white underline decoration-[#555] underline-offset-4">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof resetPasswordSchema>>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token, password: "" },
  });

  return (
    <div>
      <p className="eyebrow mb-3">Account recovery</p>
      <h1 className="h2">Choose a new password</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-muted">
        Use at least 8 characters. You will be signed in with your new password
        after this.
      </p>
      <form
        className="mt-6 space-y-3.5"
        noValidate
        onSubmit={handleSubmit(async (values) => {
          setError(null);
          const result = await authClient.resetPassword({
            newPassword: values.password,
            token: values.token,
          });
          if (result.error) {
            setError(result.error.message ?? "Could not reset that password.");
            return;
          }
          toast.success("Password updated. Sign in with the new password.");
          router.push("/sign-in?reset=1");
          router.refresh();
        })}
      >
        <FormError message={error} />
        <div>
          <label htmlFor="password" className="label">
            New password
          </label>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            registration={register("password")}
          />
          {errors.password ? (
            <p className="field-error">{errors.password.message}</p>
          ) : null}
        </div>
        <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full">
          {isSubmitting ? "Updating…" : "Update password"}
        </button>
      </form>
    </div>
  );
}
