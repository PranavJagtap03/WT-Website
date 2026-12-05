import { FormEvent, useState } from "react";
import {
  User,
  Mail,
  Phone,
  Lock,
  MapPin,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle,
  ShieldCheck,
  Users,
  Building2,
} from "lucide-react";
import { content as c } from "../content";
import { Mascot } from "../components/Mascot";
import { signUpStaff } from "../services/authService";
import { normalizeEmail, normalizePhone, isValidIndianMobile } from "../services/normalize";
import { usePageMeta, PAGE_META } from "../lib/usePageMeta";

export function AdminSignupPage() {
  usePageMeta(PAGE_META.signup);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [branch, setBranch] = useState<"Bharti Vidyapeeth" | "Ambegaon">("Bharti Vidyapeeth");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [consentAgreed, setConsentAgreed] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState("");

  const navigate = (path: string) => {
    window.history.pushState({}, "", path);
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const calculateStrength = (pwd: string) => {
    if (!pwd) return 0;
    let score = 0;
    if (pwd.length >= 6) score += 1;
    if (pwd.length >= 8 && /[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
    if (/\d/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd) || pwd.length >= 10) score += 1;
    return score;
  };

  const strengthScore = calculateStrength(password);
  const strengthLabels = ["Weak", "Fair", "Good", "Strong"];
  const strengthColors = ["#EF4444", "#F59E0B", "#10B981", "#059669"];

  const triggerError = (msg: string) => {
    setErrorMessage(msg);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!fullName.trim()) {
      triggerError("Please enter your full name.");
      return;
    }
    const cleanPhone = normalizePhone(phone);
    if (!isValidIndianMobile(cleanPhone)) {
      triggerError("Enter a valid 10-digit mobile number starting with 6, 7, 8 or 9.");
      return;
    }
    const normEmail = normalizeEmail(email);
    if (!normEmail || !normEmail.includes("@") || !normEmail.includes(".")) {
      triggerError("Please enter a valid email address.");
      return;
    }
    if (!password || password.length < 6) {
      triggerError("Password must be at least 6 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      triggerError("Password and confirm password do not match.");
      return;
    }
    if (!consentAgreed) {
      triggerError("Please tick the box to continue.");
      return;
    }

    setIsLoading(true);

    try {
      // Staff sign up: pending request awaiting principal approval (approved: false)
      const res = await signUpStaff({
        name: fullName.trim(),
        email: normEmail,
        phone: cleanPhone,
        branch,
        password,
      });

      if (res.error) {
        setIsLoading(false);
        triggerError(res.error);
        return;
      }

      setIsLoading(false);
      setSubmittedEmail(normEmail);
      setSubmitted(true);
    } catch {
      setIsLoading(false);
      triggerError("Could not complete registration. Please try again.");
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
              <span>Branch-wise admissions workflow</span>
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
            <h1 className="admin-auth-title">Staff Access Request</h1>
            <p className="admin-auth-desc">
              Request administrative staff credentials for your campus
            </p>
          </div>

          {/* Success View */}
          {submitted ? (
            <div className="signup-success-view">
              <div className="success-icon-wrap">
                <CheckCircle size={52} color="#059669" />
              </div>
              <h2>Request sent!</h2>
              <div className="admin-info-box" style={{ margin: "1.25rem 0", textAlign: "left" }}>
                <Mail size={18} color="#1D4ED8" />
                <span>
                  <strong>Verify your email:</strong> We've sent a verification link to <strong>{submittedEmail}</strong>. Please check your inbox.
                </span>
              </div>
              <p className="success-main-text">
                The principal will approve your account.
              </p>
              <p className="success-sub-text">
                Once authorized, you will be able to log in and manage admissions and parent enquiries for your assigned campus (
                <strong>{branch}</strong>).
              </p>
              <div className="success-actions">
                <button
                  type="button"
                  className="button button--primary"
                  onClick={() => navigate("/login")}
                >
                  Go to Login Screen
                </button>
                <button
                  type="button"
                  className="button button--outline"
                  onClick={() => navigate("/")}
                >
                  Return to Website
                </button>
              </div>
            </div>
          ) : (
            <>
              {errorMessage && (
                <div className="admin-error-box" role="alert" aria-live="assertive">
                  <AlertCircle size={18} color="#B91C1C" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="admin-auth-form" noValidate>
                <div className="form-group">
                  <label htmlFor="signup-name">
                    <span>Full Name *</span>
                  </label>
                  <div className="input-with-leading-icon">
                    <span className="leading-icon">
                      <User size={18} color="#1F2A44" strokeWidth={2} />
                    </span>
                    <input
                      id="signup-name"
                      type="text"
                      name="name"
                      placeholder="e.g. Anjali Sharma"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      disabled={isLoading}
                      required
                    />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="signup-phone">
                      <span>10-Digit Mobile Phone *</span>
                    </label>
                    <div className="input-with-leading-icon">
                      <span className="leading-icon">
                        <Phone size={18} color="#1F2A44" strokeWidth={2} />
                      </span>
                      <input
                        id="signup-phone"
                        type="tel"
                        name="phone"
                        inputMode="tel"
                        autoComplete="tel"
                        maxLength={10}
                        placeholder="98XXXXXXXX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        disabled={isLoading}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="signup-email">
                      <span>Email Address *</span>
                    </label>
                    <div className="input-with-leading-icon">
                      <span className="leading-icon">
                        <Mail size={18} color="#1F2A44" strokeWidth={2} />
                      </span>
                      <input
                        id="signup-email"
                        type="email"
                        name="email"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        inputMode="email"
                        autoComplete="email"
                        placeholder="teacher@geniuschamps.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={isLoading}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Staff Campus Selection */}
                <div className="form-group">
                  <label htmlFor="signup-branch">
                    <span>Assigned Campus / Branch *</span>
                  </label>
                  <div className="input-with-leading-icon">
                    <span className="leading-icon">
                      <MapPin size={18} color="#1F2A44" strokeWidth={2} />
                    </span>
                    <select
                      id="signup-branch"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value as any)}
                      disabled={isLoading}
                      required
                    >
                      {c.branches.items.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.displayLabel} Branch
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="signup-password">
                      <span>Password *</span>
                    </label>
                    <div className="input-with-leading-icon input-password-wrapper">
                      <span className="leading-icon">
                        <Lock size={18} color="#1F2A44" strokeWidth={2} />
                      </span>
                      <input
                        id="signup-password"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        autoComplete="new-password"
                        placeholder="Create password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        disabled={isLoading}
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

                    {/* Password Strength Meter */}
                    {password && (
                      <div className="password-strength-box" aria-live="polite">
                        <div className="strength-meter-bar">
                          {[1, 2, 3, 4].map((step) => (
                            <div
                              key={step}
                              className="strength-step"
                              style={{
                                backgroundColor:
                                  strengthScore >= step
                                    ? strengthColors[strengthScore - 1]
                                    : "#E2E8F0",
                              }}
                            />
                          ))}
                        </div>
                        <span
                          className="strength-label"
                          style={{ color: strengthColors[Math.max(0, strengthScore - 1)] }}
                        >
                          Strength: {strengthLabels[Math.max(0, strengthScore - 1)]}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="signup-confirm-password">
                      <span>Confirm Password *</span>
                    </label>
                    <div className="input-with-leading-icon input-password-wrapper">
                      <span className="leading-icon">
                        <Lock size={18} color="#1F2A44" strokeWidth={2} />
                      </span>
                      <input
                        id="signup-confirm-password"
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        autoComplete="new-password"
                        placeholder="Confirm password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        disabled={isLoading}
                        required
                      />
                      <button
                        type="button"
                        className="password-toggle-btn"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                        tabIndex={-1}
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={18} color="#1F2A44" strokeWidth={2} />
                        ) : (
                          <Eye size={18} color="#1F2A44" strokeWidth={2} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={consentAgreed}
                      onChange={(e) => setConsentAgreed(e.target.checked)}
                      disabled={isLoading}
                      required
                    />
                    <span>
                      I confirm that I am an authorized staff member of Genius Champ's Pre-School, agree to the{" "}
                      <a href="/privacy" target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline", color: "inherit" }}>
                        Privacy Policy
                      </a>
                      , and request administrative access.
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="button button--primary admin-submit-btn"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    "Processing..."
                  ) : (
                    <>
                      <span>Submit Staff Request</span>
                      <ArrowRight size={18} color="#FFFFFF" strokeWidth={2} />
                    </>
                  )}
                </button>
              </form>

              <div className="admin-auth-footer">
                <p>
                  Already have an account?{" "}
                  <button
                    type="button"
                    className="link-btn link-btn--strong link-btn--coral"
                    onClick={() => navigate("/login")}
                  >
                    Sign in here
                  </button>
                </p>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
