import { useState } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";
import { AuthShell } from "@/components/AuthShell";
import PasswordValidation, { isPasswordValid } from "@/components/PasswordValidation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const Auth = () => {
  const { user, loading } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [isForgot, setIsForgot] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { signIn, signUp } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (user) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const { error } = isLogin ? await signIn(email, password) : await signUp(email, password);
    setSubmitting(false);
    if (error) {
      toast.error(error.message);
    } else if (!isLogin) {
      toast.success("Check your email to confirm your account!");
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setSubmitting(false);
    if (error) {
      toast.error("Something went wrong. Please try again.");
    } else {
      toast.success("Reset link sent! Check your email.");
    }
  };

  if (isForgot) {
    return (
      <AuthShell>
        <h2 className="text-4xl font-bold leading-tight">Reset your password</h2>
        <p className="mt-1 text-muted-foreground">Enter your email and we'll send you a reset link.</p>
        <form onSubmit={handleForgotPassword} className="mt-7 space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-12"
            />
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? "Sending..." : "Send reset link"}
          </Button>
        </form>
        <button
          type="button"
          onClick={() => setIsForgot(false)}
          className="mt-4 min-h-11 font-semibold text-primary underline underline-offset-4"
        >
          Back to sign in
        </button>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <h2 className="text-4xl font-bold leading-tight">{isLogin ? "Sign in" : "Create your account"}</h2>
      <p className="mt-1 text-muted-foreground">
        {isLogin
          ? "Pick up your goal plan and dashboard where you left them."
          : "Start with your goals, income, expenses, savings and risk comfort."}
      </p>
      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="h-12"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete={isLogin ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={isLogin ? 1 : 8}
            className="h-12"
          />
          {!isLogin ? <PasswordValidation password={password} show={!isLogin} /> : null}
          {isLogin ? (
            <button
              type="button"
              onClick={() => setIsForgot(true)}
              className="min-h-11 text-sm font-semibold text-primary underline underline-offset-4"
            >
              Forgot password?
            </button>
          ) : null}
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={submitting || (!isLogin && !isPasswordValid(password))}>
          {submitting ? "Please wait..." : isLogin ? "Sign in" : "Create account"}
        </Button>
      </form>
      <p className="mt-5">
        {isLogin ? "New to WealthPulse?" : "Already have an account?"}{" "}
        <button
          type="button"
          onClick={() => setIsLogin(!isLogin)}
          className="min-h-11 font-semibold text-primary underline underline-offset-4"
        >
          {isLogin ? "Create an account" : "Sign in"}
        </button>
      </p>
      <p className="mt-6 border-t border-border pt-4 text-sm text-muted-foreground">
        WealthPulse is for looking and planning. It never moves your money.
      </p>
    </AuthShell>
  );
};

export default Auth;
