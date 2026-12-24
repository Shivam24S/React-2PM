import { useState } from "react";
import { Container, Form, Spinner } from "react-bootstrap";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { firebaseAuth, googleAuthProvider } from "../../fireBase/fireBase";
import { useAuth } from "../../context/useAuth";
import BrandMark from "../ui/BrandMark";
import LoadingPage from "../ui/LoadingPage";
import {
  IconAlertCircle,
  IconArrowRight,
  IconCheck,
  IconEye,
  IconEyeOff,
} from "../ui/Icons";

function mapAuthError(code) {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password. Please check your details and try again.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in instead.";
    case "auth/weak-password":
      return "Please choose a stronger password (at least 6 characters).";
    case "auth/invalid-email":
      return "That doesn't look like a valid email address.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled before completing.";
    case "auth/network-request-failed":
      return "Network error. Please check your connection and try again.";
    default:
      return "Authentication failed. Please try again.";
  }
}

export default function Login() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const fromState = location.state?.from;
  const redirectTarget = fromState?.pathname
    ? `${fromState.pathname}${fromState.search || ""}`
    : "/trips";

  const [mode, setMode] = useState("login"); // login | signup | reset
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return <LoadingPage message="Checking your session..." />;
  }

  if (user) {
    return <Navigate to={redirectTarget} replace />;
  }

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setFormError("");
    setFormSuccess("");
  };

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    }
    if (formError) setFormError("");
  };

  const validate = () => {
    const errors = {};
    const email = form.email.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Please enter a valid email address.";
    }
    if (mode !== "reset") {
      if (!form.password) {
        errors.password = "Please enter your password.";
      } else if (mode === "signup" && form.password.length < 6) {
        errors.password = "Password must be at least 6 characters.";
      }
    }
    if (mode === "signup" && form.name.trim().length < 2) {
      errors.name = "Please enter your full name.";
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    setFormError("");
    setFormSuccess("");

    try {
      const email = form.email.trim();

      if (mode === "reset") {
        await sendPasswordResetEmail(firebaseAuth, email);
        setFormSuccess("Password reset email sent. Check your inbox for instructions.");
        return;
      }

      if (mode === "login") {
        await signInWithEmailAndPassword(firebaseAuth, email, form.password);
        navigate(redirectTarget, { replace: true });
      } else {
        const result = await createUserWithEmailAndPassword(
          firebaseAuth,
          email,
          form.password,
        );
        if (form.name.trim()) {
          await updateProfile(result.user, { displayName: form.name.trim() });
        }
        navigate(redirectTarget, { replace: true });
      }
    } catch (error) {
      setFormError(mapAuthError(error?.code));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    if (submitting) return;
    setSubmitting(true);
    setFormError("");
    setFormSuccess("");

    try {
      await signInWithPopup(firebaseAuth, googleAuthProvider);
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      setFormError(mapAuthError(error?.code));
    } finally {
      setSubmitting(false);
    }
  };

  const heading =
    mode === "login"
      ? "Welcome back"
      : mode === "signup"
        ? "Create your account"
        : "Reset your password";

  const subheading =
    mode === "login"
      ? "Sign in to reserve trips and manage your upcoming bookings."
      : mode === "signup"
        ? "Join Wanderly to unlock seamless bookings across 16 global escapes."
        : "Enter your account email and we'll send you a reset link.";

  return (
    <div className="w-auth-wrap">
      <Container>
        <div className="w-auth-card">
          {/* Editorial Photo Panel */}
          <div className="w-auth-visual">
            <img
              src="https://images.pexels.com/photos/1285625/pexels-photo-1285625.jpeg"
              alt="Santorini coastline at golden hour"
            />
            <div className="w-auth-visual-inner">
              <div className="d-inline-flex align-items-center gap-2 mb-3">
                <BrandMark light size={28} />
                <span
                  style={{
                    fontFamily: "var(--w-font-display)",
                    fontSize: "1.35rem",
                    fontWeight: 600,
                  }}
                >
                  Wanderly
                </span>
              </div>
              <h2
                className="text-white mb-2"
                style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.2rem)", fontWeight: 500 }}
              >
                Your next story starts with a single <em style={{ color: "#f3c4b2" }}>departure</em>.
              </h2>
              <p className="mb-0" style={{ color: "rgba(255,255,255,0.82)", fontSize: "0.94rem" }}>
                Keep every itinerary, traveler detail, and reservation organized privately in one
                place.
              </p>
            </div>
          </div>

          {/* Auth Form Pane */}
          <div className="w-auth-form-pane">
            <span className="w-eyebrow mb-2">
              {mode === "login"
                ? "Sign In"
                : mode === "signup"
                  ? "Get Started"
                  : "Account Recovery"}
            </span>
            <h1 className="h2 fw-semibold mb-1">{heading}</h1>
            <p className="text-muted small mb-4">{subheading}</p>

            {fromState?.pathname && mode !== "reset" && (
              <div className="w-alert w-alert-info mb-3">
                <IconAlertCircle size={16} className="flex-shrink-0 mt-1" />
                <span>
                  {fromState.pathname.startsWith("/myBookings")
                    ? "Please sign in to view your bookings."
                    : "Please sign in to continue to your booking."}
                </span>
              </div>
            )}

            {formError && (
              <div className="w-alert w-alert-error mb-3" role="alert">
                <IconAlertCircle size={16} className="flex-shrink-0 mt-1" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="w-alert w-alert-success mb-3" role="status">
                <IconCheck size={16} className="flex-shrink-0 mt-1" />
                <span>{formSuccess}</span>
              </div>
            )}

            <Form onSubmit={handleSubmit} noValidate>
              {mode === "signup" && (
                <Form.Group className="mb-3" controlId="auth-name">
                  <Form.Label className="w-form-label">Full Name</Form.Label>
                  <Form.Control
                    type="text"
                    className={`w-control${fieldErrors.name ? " is-invalid" : ""}`}
                    placeholder="e.g. Ananya Mehta"
                    value={form.name}
                    onChange={(e) => handleFieldChange("name", e.target.value)}
                    autoComplete="name"
                    disabled={submitting}
                  />
                  {fieldErrors.name && (
                    <div className="invalid-feedback d-block">{fieldErrors.name}</div>
                  )}
                </Form.Group>
              )}

              <Form.Group className="mb-3" controlId="auth-email">
                <Form.Label className="w-form-label">Email Address</Form.Label>
                <Form.Control
                  type="email"
                  className={`w-control${fieldErrors.email ? " is-invalid" : ""}`}
                  placeholder="name@example.com"
                  value={form.email}
                  onChange={(e) => handleFieldChange("email", e.target.value)}
                  autoComplete="email"
                  disabled={submitting}
                />
                {fieldErrors.email && (
                  <div className="invalid-feedback d-block">{fieldErrors.email}</div>
                )}
              </Form.Group>

              {mode !== "reset" && (
                <Form.Group className="mb-3" controlId="auth-password">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <Form.Label className="w-form-label mb-0">Password</Form.Label>
                    {mode === "login" && (
                      <button
                        type="button"
                        className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
                        style={{ color: "var(--w-teal)", fontSize: "0.8rem" }}
                        onClick={() => switchMode("reset")}
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="position-relative">
                    <Form.Control
                      type={showPassword ? "text" : "password"}
                      className={`w-control pe-5${fieldErrors.password ? " is-invalid" : ""}`}
                      placeholder={
                        mode === "signup" ? "Minimum 6 characters" : "Enter your password"
                      }
                      value={form.password}
                      onChange={(e) => handleFieldChange("password", e.target.value)}
                      autoComplete={mode === "login" ? "current-password" : "new-password"}
                      disabled={submitting}
                    />
                    <button
                      type="button"
                      className="btn btn-link p-0 position-absolute top-50 end-0 translate-middle-y me-3 text-muted d-inline-flex"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <IconEyeOff size={17} /> : <IconEye size={17} />}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <div className="invalid-feedback d-block">{fieldErrors.password}</div>
                  )}
                </Form.Group>
              )}

              <button
                type="submit"
                className="w-btn w-btn-primary w-btn-lg w-100 mt-2"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Spinner size="sm" animation="border" />
                    <span>
                      {mode === "login"
                        ? "Signing in..."
                        : mode === "signup"
                          ? "Creating account..."
                          : "Sending link..."}
                    </span>
                  </>
                ) : (
                  <>
                    <span>
                      {mode === "login"
                        ? "Sign In"
                        : mode === "signup"
                          ? "Create Account"
                          : "Send Reset Link"}
                    </span>
                    <IconArrowRight size={16} />
                  </>
                )}
              </button>
            </Form>

            {mode !== "reset" && (
              <>
                <div className="w-divider-text my-4">or</div>
                <button
                  type="button"
                  className="w-google-btn"
                  onClick={handleGoogle}
                  disabled={submitting}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </button>
              </>
            )}

            <div className="text-center mt-4 small" style={{ color: "var(--w-muted)" }}>
              {mode === "login" && (
                <>
                  New to Wanderly?{" "}
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 fw-bold text-decoration-none"
                    style={{ color: "var(--w-accent)" }}
                    onClick={() => switchMode("signup")}
                  >
                    Create an account
                  </button>
                </>
              )}
              {mode === "signup" && (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 fw-bold text-decoration-none"
                    style={{ color: "var(--w-accent)" }}
                    onClick={() => switchMode("login")}
                  >
                    Sign in
                  </button>
                </>
              )}
              {mode === "reset" && (
                <button
                  type="button"
                  className="btn btn-link btn-sm p-0 fw-bold text-decoration-none"
                  style={{ color: "var(--w-accent)" }}
                  onClick={() => switchMode("login")}
                >
                  ← Back to sign in
                </button>
              )}
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
