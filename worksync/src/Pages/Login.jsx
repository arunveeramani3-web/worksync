import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  Users,
  ShieldCheck,
  Headset,
  ClipboardCheck,
  TrendingUp,
} from "lucide-react";

import {
  authenticateAdmin,
  clearAdminAuth,
} from "../services/adminAuth";

// Demo Users - Temporary

const DEMO_USERS = [
  {
    email: "dispatcher@gmail.com",
    password: "1234",
    role: "dispatcher",
  },
  {
    email: "technician@gmail.com",
    password: "1234",
    role: "technician",
  },
  {
    email: "customer@gmail.com",
    password: "1234",
    role: "customer",
  },
  {
    email: "customercare@gmail.com",
    password: "1234",
    role: "customer-care",
  },
];

const BRAND_FEATURES = [
  {
    icon: Users,
    label: "Workforce Management",
  },
  {
    icon: ClipboardCheck,
    label: "Field Service Coordination",
  },
  {
    icon: Headset,
    label: "Customer Support Management",
  },
  {
    icon: TrendingUp,
    label: "Business Growth & Analytics",
  },
];

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Clear previous Admin authentication

  useEffect(() => {
    clearAdminAuth();
  }, []);

  // Login Function

  async function handleLogin(event) {
    event.preventDefault();

    if (loading) return;

    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    // Empty Field Validation

    if (!normalizedEmail && !password) {
      setError("Please enter email and password");
      return;
    }

    if (!normalizedEmail) {
      setError("Please enter your email");
      return;
    }

    if (!password) {
      setError("Please enter your password");
      return;
    }

    // ======================================
    // REAL ADMIN BACKEND AUTHENTICATION
    // ======================================

    if (normalizedEmail === "admin@gmail.com") {
      setLoading(true);

      try {
        await authenticateAdmin(password);

        setPassword("");

        navigate("/admin", {
          replace: true,
        });
      } catch (exception) {
        setError(
          exception.message || "Unable to sign in"
        );
      } finally {
        setLoading(false);
      }

      return;
    }

    // ======================================
    // OTHER ROLES - TEMPORARY DEMO LOGIN
    // ======================================

    clearAdminAuth();

    const user = DEMO_USERS.find(
      (account) =>
        account.email === normalizedEmail &&
        account.password === password
    );

    if (!user) {
      setError("Invalid email or password");
      return;
    }

    // Customer Login

    if (user.role === "customer") {
      navigate("/customer", {
        replace: true,
        state: {
          customerProfile: {
            name: "Customer",
            email: user.email,
            phone: "",
          },
        },
      });

      return;
    }

    // Other Role Navigation

    navigate(`/${user.role}`, {
      replace: true,
    });
  }

  return (
    <div className="login-page">
      <div className="brand-section">

        <div className="brand-identity">
          <div
            className="brand-logo"
            aria-hidden="true"
          >
            W
          </div>

          <div>
            <h1>WorkSync</h1>
            <span>ENTERPRISE SOLUTIONS</span>
          </div>
        </div>

        <div className="brand-content">
          <div className="brand-tag">
            UNIFIED SERVICE MANAGEMENT
          </div>

          <h2>
            Smart Workforce.
            <br />
            <span>Seamless Service.</span>
            <br />
            Better Business.
          </h2>

          <p>
            Empower your workforce, streamline field
            operations and deliver exceptional customer
            service through one unified business
            management platform.
          </p>

          <div className="brand-features">
            {BRAND_FEATURES.map(
              ({ icon: Icon, label }) => (
                <div
                  className="brand-feature"
                  key={label}
                >
                  <div className="feature-icon">
                    <Icon
                      size={19}
                      aria-hidden="true"
                    />
                  </div>

                  <span>{label}</span>
                </div>
              )
            )}
          </div>
        </div>

        <div className="brand-footer">
          Connected Workforce. Better Operations.
        </div>
      </div>

      <div className="form-section">
        <div className="login-box">

          <div className="login-heading">
            <div className="login-security-icon">
              <ShieldCheck
                size={30}
                aria-hidden="true"
              />
            </div>

            <h2>Welcome Back</h2>

            <p>
              Enter your credentials to access your
              workspace.
            </p>
          </div>

          <form
            onSubmit={handleLogin}
            noValidate
            aria-busy={loading}
          >
            <div className="login-form-group">
              <label htmlFor="login-email">
                Email Address
              </label>

              <div className="login-input-wrapper">
                <Mail
                  size={18}
                  aria-hidden="true"
                />

                <input
                  id="login-email"
                  type="email"
                  placeholder="Enter your email"
                  autoComplete="username"
                  value={email}
                  disabled={loading}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError("");
                  }}
                />
              </div>
            </div>

            <div className="login-form-group">
              <label htmlFor="login-password">
                Password
              </label>

              <div className="login-input-wrapper">
                <LockKeyhole
                  size={18}
                  aria-hidden="true"
                />

                <input
                  id="login-password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  disabled={loading}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError("");
                  }}
                />

                <button
                  type="button"
                  className="password-toggle"
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  onClick={() =>
                    setShowPassword(
                      (visible) => !visible
                    )
                  }
                >
                  {showPassword ? (
                    <EyeOff
                      size={18}
                      aria-hidden="true"
                    />
                  ) : (
                    <Eye
                      size={18}
                      aria-hidden="true"
                    />
                  )}
                </button>
              </div>
            </div>

            <div className="login-options">
              <button
                type="button"
                className="forgot-password"
                onClick={() =>
                  setError(
                    "Please contact your system administrator to reset your password."
                  )
                }
              >
                Forgot Password?
              </button>
            </div>

            {error && (
              <div
                className="login-error"
                role="alert"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-submit-btn"
              disabled={loading}
            >
              {loading
                ? "Authenticating..."
                : "Sign In to Workspace"}

              <ArrowRight
                size={18}
                aria-hidden="true"
              />
            </button>
          </form>

          <div className="login-customer-register">
            <span>New to WorkSync?</span>

            <Link to="/customer/register">
              Create a Customer Account
            </Link>
          </div>

          <div className="login-divider" />

          <div className="login-support">
            <Headset
              size={21}
              aria-hidden="true"
            />

            <div>
              <strong>Need assistance?</strong>

              <p>
                Contact your system administrator.
              </p>
            </div>
          </div>

          <div className="login-footer">
            <ShieldCheck
              size={15}
              aria-hidden="true"
            />

            <span>
              WorkSync Enterprise Portal
            </span>
          </div>
        </div>
      </div>

      <div className="login-copyright">
        © {new Date().getFullYear()} WorkSync.
        All rights reserved.
      </div>
    </div>
  );
}