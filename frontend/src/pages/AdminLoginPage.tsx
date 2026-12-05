import { FormEvent, useEffect, useState } from "react";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Info,
  ShieldCheck,
  Users,
  Building2,
} from "lucide-react";
import { content as c } from "../content";
import { Mascot } from "../components/Mascot";
import {
  INACTIVE_ACCOUNT_MESSAGE,
  SESSION_EXPIRED_MESSAGE,
  getCurrentUser,
  getLastAuthError,
  requestPasswordReset,
  signIn,
} from "../services/authService";
import { usePageMeta, PAGE_META } from "../lib/usePageMeta";

export function AdminLoginPage() {
  usePageMeta(PAGE_META.login);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(() => {
    if (typeof window !== "undefined") {
      const fromStore = getLastAuthError();
      if (fromStore) return fromStore;
      const params = new URLSearchParams(window.location.search);
      const reason = params.get("reason");
      if (reason === "expired") {
        return SESSION_EXPIRED_MESSAGE;
      }
      if (reason === "inactive") {
        return INACTIVE_ACCOUNT_MESSAGE;
      }
    }
    return "";
  });
  const [isSuccess, setIsSuccess] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  const navigate = (path: string) => {
    window.history.pushState({}, "", path);
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // If already authenticated, redirect to admin dashboard
  useEffect(() => {
    getCurrentUser().then((user) => {
      if (user) {
        navigate("/admin");
      }
    });
  }, []);

  const triggerError = (msg: string) => {
    setErrorMessage(msg);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setResetMessage(null);

    const trimmed = identifier.trim();
    if (!trimmed) {
      triggerError("Please enter your official school email address.");
      return;
    }

    if (!password) {
      triggerError("Please enter your password.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await signIn(trimmed, password);
      if (res.error) {
        setIsLoading(false);
        triggerError(res.error);
        return;
      }

      setIsSuccess(true);
      setTimeout(() => {
        navigate("/admin");
      }, 500);
    } catch {
      setIsLoading(false);
      triggerError("Incorrect email or password");
    }
  };

  const handleForgotPassword = async () => {
    const trimmed = identifier.trim();
    if (!trimmed) {
      triggerError("Please enter your email address in the field above to reset your password.");
      return;
    }
    setIsResetting(true);
    try {
      const res = await requestPasswordReset(trimmed);
      setResetMessage(res.message);
      setErrorMessage("");
    } catch {
      triggerError("Could not process password reset request. Please try again.");
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="admin-auth-page">
      {/* Top Bar with Back to Website Link */}
      <div className="admin-auth-topbar">
        <button
          type="button"
          className="link-btn link-btn--back inline-arrow-link"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={16} color="var(--navy)" strokeWidth={2} />
          <span>Back to website</span>
        </button>
      </div>

      {/* Two-Panel Split Layout */}
      <div className="admin-auth-split-layout">
        {/* Left Panel: Static Brand Panel (Visible on Desktop >= 1024px) */}
        <aside className="auth-brand-panel" aria-label="School information">
          <div className="auth-brand-badge">
            <img
              src={c.brand.logo}
              alt={c.brand.name}
              className="auth-brand-logo"
            />
            <div className="auth-brand-badge-text">
              <span className="auth-brand-subtitle">Edukids Foundation's</span>
              <h2 className="auth-brand-name">Genius Champ's Pre-School</h2>
            </div>
          </div>

          <p className="auth-brand-tagline">“Enlight your future”</p>

          <div className="auth-brand-mascot-wrap">
            <Mascot mode="static" className="auth-brand-mascot" />
          </div>

          <div className="auth-brand-features">
            <div className="auth-feature-item">
              <span className="auth-feature-icon">
                <Users size={18} color="var(--sky-dark)" strokeWidth={2.2} />
              </span>
              <span>Manage enquiries and applications</span>
            </div>
            <div className="auth-feature-item">
              <span className="auth-feature-icon">
                <Building2 size={18} color="var(--sky-dark)" strokeWidth={2.2} />
              </span>
              <span>Multi-branch admissions workflow</span>
            </div>
            <div className="auth-feature-item">
              <span className="auth-feature-icon">
                <ShieldCheck size={18} color="var(--sky-dark)" strokeWidth={2.2} />
              </span>
              <span>Authorized staff &amp; principal portal</span>
            </div>
          </div>
        </aside>

        {/* Right Panel: White Form Card */}
        <main className="admin-auth-card">
          {/* Mobile/Tablet Brand Header (Shown under 1024px) */}
          <div className="auth-mobile-brand">
            <img
              src={c.brand.logo}
              alt={c.brand.name}
              className="auth-mobile-logo"
            />
            <div className="auth-mobile-brand-text">
              <span className="auth-mobile-subtitle">Edukids Foundation's</span>
              <h2 className="auth-mobile-name">Genius Champ's Pre-School</h2>
            </div>
          </div>

          <div className="admin-auth-card__header">
            <h1 className="admin-auth-title">Staff &amp; Principal Portal</h1>
            <p className="admin-auth-desc">
              Sign in with your campus administrative credentials
            </p>
          </div>

          {/* Inline Alert / Error Notice */}
          {errorMessage && (
            <div className="admin-error-box" role="alert" aria-live="assertive">
              <AlertCircle size={18} color="#B91C1C" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Reset password message */}
          {resetMessage && (
            <div className="admin-info-box" role="status" aria-live="polite">
              <Info size={18} color="#1D4ED8" />
              <span>{resetMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="admin-auth-form" noValidate>
            <div className="form-group">
              <label htmlFor="login-identifier">
                <span>Staff Email Address</span>
              </label>
              <div className="input-with-leading-icon">
                <span className="leading-icon">
                  <Mail size={18} color="#1F2A44" strokeWidth={2} />
                </span>
                <input
                  id="login-identifier"
                  type="email"
                  name="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  autoComplete="email"
                  placeholder="staff@geniuschamps.com"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  disabled={isLoading || isSuccess}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <div className="label-with-action">
                <label htmlFor="login-password">
                  <span>Password</span>
                </label>
                <button
                  type="button"
                  className="link-btn link-btn--coral link-btn--small"
                  onClick={handleForgotPassword}
                  disabled={isResetting || isLoading}
                >
                  Forgot password?
                </button>
              </div>
              <div className="input-with-leading-icon input-password-wrapper">
                <span className="leading-icon">
                  <Lock size={18} color="#1F2A44" strokeWidth={2} />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading || isSuccess}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff size={18} color="#1F2A44" strokeWidth={2} />
                  ) : (
                    <Eye size={18} color="#1F2A44" strokeWidth={2} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="button button--primary admin-submit-btn"
              disabled={isLoading || isSuccess}
            >
              {isLoading ? (
                <span className="btn-spinner-content">Signing in...</span>
              ) : isSuccess ? (
                "Opening Dashboard..."
              ) : (
                <>
                  <span>Login to Staff Portal</span>
                  <ArrowRight size={18} color="#FFFFFF" strokeWidth={2} />
                </>
              )}
            </button>
          </form>

          {/* Card Footer Links */}
          <div className="admin-auth-footer">
            <p>
              New staff member?{" "}
              <button
                type="button"
                className="link-btn link-btn--strong link-btn--coral"
                onClick={() => navigate("/signup")}
              >
                Register as Staff
              </button>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
