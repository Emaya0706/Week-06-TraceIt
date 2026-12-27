import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowRight, Eye, EyeSlash } from "@phosphor-icons/react";
import { useAuth } from "../context/AuthContext";
import Field from "./Field";
import MatchStory from "./MatchStory";
import { textRules, emailRules, usernameRules } from "../validation";

export default function AccountForm({ registerMode = false }) {
  const { user, login, register: createAccount, getUser } = useAuth();
  const { state } = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm();

  if (user) return <Navigate to={state?.from || "/"} replace />;

  async function submit(values) {
    try {
      const error = await (registerMode
        ? createAccount(values)
        : login(values.username, values.password));
      if (error) setError("root", { message: error });
    } catch {
      setError("root", { message: "Please open TraceIt on localhost or HTTPS and try again." });
    }
  }

  function fillDemo(id) {
    const account = getUser(id);
    reset({ username: account.username, password: "traceit" });
  }

  function togglePassword() {
    setShowPassword(!showPassword);
  }

  let buttonText = registerMode ? "Create account" : "Log in";
  if (isSubmitting) {
    buttonText = registerMode ? "Creating account…" : "Signing in…";
  }

  return (
    <div className="shell auth-layout">
      <section className="auth-form panel">
        <h1>{registerMode ? "Join the community" : "Welcome back"}</h1>
        <p>
          {registerMode
            ? "Create your TraceIt account to start reporting and claiming items."
            : "Sign in to manage your reports and help reunite belongings."}
        </p>
        <form onSubmit={handleSubmit(submit)} noValidate>
          {registerMode && (
            <Field label="Full name" error={errors.name}>
              <input
                autoComplete="name"
                placeholder="Your name"
                {...register("name", textRules(2, 60))}
              />
            </Field>
          )}
          <Field label={registerMode ? "Username" : "Username or email"} error={errors.username}>
            <input
              autoComplete="username"
              placeholder={registerMode ? "Choose a username" : "Your username or email"}
              {...register("username", registerMode ? usernameRules : textRules(3, 100))}
            />
          </Field>
          {registerMode && (
            <Field label="Email" error={errors.email}>
              <input
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                {...register("email", emailRules)}
              />
            </Field>
          )}
          <Field label="Password" error={errors.password}>
            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete={registerMode ? "new-password" : "current-password"}
                placeholder="At least 6 characters"
                {...register("password", textRules(6, 100))}
              />
              <button
                className="icon-button"
                type="button"
                onClick={togglePassword}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <span className="eye-icon" key={showPassword}>
                  {showPassword ? <EyeSlash size={21} /> : <Eye size={21} />}
                </span>
              </button>
            </div>
          </Field>
          {errors.root && (
            <p className="field-error" role="alert">
              {errors.root.message}
            </p>
          )}
          <button className="button primary full" disabled={isSubmitting}>
            {buttonText} <ArrowRight size={20} />
          </button>
        </form>
        <p className="auth-switch">
          {registerMode ? "Already a member? " : "New to TraceIt? "}
          <Link to={registerMode ? "/login" : "/register"} state={state}>
            {registerMode ? "Log in" : "Create account"}
          </Link>
        </p>
        {!registerMode && (
          <div className="demo-area">
            <p>Try a demo account</p>
            <div className="button-row">
              {["priya", "arjun"].map((id) => (
                <button
                  className="button secondary"
                  key={id}
                  type="button"
                  onClick={() => fillDemo(id)}
                >
                  <span className="demo-initial" aria-hidden="true">{id === "priya" ? "P" : "A"}</span>
                  <span>{id === "priya" ? "Priya" : "Arjun"}</span>
                  <ArrowRight className="demo-arrow" size={16} />
                </button>
              ))}
            </div>
          </div>
        )}
        <small className="muted">Practice app. Please use fictional personal details.</small>
      </section>
      <MatchStory />
    </div>
  );
}
