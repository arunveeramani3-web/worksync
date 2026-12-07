import { useState } from "react";
import { useNavigate } from "react-router-dom";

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
  TrendingUp
} from "lucide-react";

function Login() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  // LOGIN FUNCTION

  function handleLogin(e) {

    e.preventDefault();
    setError("");

    if (email.trim() === "" && password === "") {
      setError("Please enter email and password");
      return;
    }

    if (email.trim() === "") {
      setError("Please enter your email");
      return;
    }

    if (password === "") {
      setError("Please enter your password");
      return;
    }

    const users = [
      {
        email: "admin@gmail.com",
        password: "1234",
        role: "admin"
      },
      {
        email: "dispatcher@gmail.com",
        password: "1234",
        role: "dispatcher"
      },
      {
        email: "technician@gmail.com",
        password: "1234",
        role: "technician"
      },
      {
        email: "customer@gmail.com",
        password: "1234",
        role: "customer"
      },
      {
  email: "customercare@gmail.com",
  password: "1234",
  role: "customer-care"
}
    ];

    const user = users.find(
      (item) =>
        item.email === email.trim().toLowerCase() &&
        item.password === password
    );

    if (user) {
      navigate("/" + user.role);
    } else {
      setError("Invalid email or password");
    }
  }

  return (

    <div className="login-page">

      {/* LEFT BRAND SECTION */}

      <div className="brand-section">

        {/* WORKSYNC LOGO */}

        <div className="brand-identity">

          <div className="brand-logo">W</div>

          <div>
            <h1>WorkSync</h1>
            <span>ENTERPRISE SOLUTIONS</span>
          </div>

        </div>

        {/* BRAND CONTENT */}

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
            Empower your workforce, streamline field operations
            and deliver exceptional customer service through
            one unified business management platform.
          </p>

          {/* BUSINESS FEATURES */}

          <div className="brand-features">

            <div className="brand-feature">

              <div className="feature-icon">
                <Users size={19} />
              </div>

              <span>Workforce Management</span>

            </div>

            <div className="brand-feature">

              <div className="feature-icon">
                <ClipboardCheck size={19} />
              </div>

              <span>Field Service Coordination</span>

            </div>

            <div className="brand-feature">

              <div className="feature-icon">
                <Headset size={19} />
              </div>

              <span>Customer Support Management</span>

            </div>

            <div className="brand-feature">

              <div className="feature-icon">
                <TrendingUp size={19} />
              </div>

              <span>Business Growth & Analytics</span>

            </div>

          </div>

        </div>

        <div className="brand-footer">
          Connected Workforce. Better Operations.
        </div>

      </div>

      {/* RIGHT LOGIN SECTION */}

      <div className="form-section">

        <div className="login-box">

          {/* LOGIN HEADER */}

          <div className="login-heading">

            <div className="login-security-icon">
              <ShieldCheck size={30} />
            </div>

            <h2>Welcome Back</h2>

            <p>
              Enter your credentials to access your workspace.
            </p>

          </div>

          {/* LOGIN FORM */}

          <form onSubmit={handleLogin} noValidate>

            {/* EMAIL ADDRESS */}

            <div className="login-form-group">

              <label htmlFor="login-email">
                Email Address
              </label>

              <div className="login-input-wrapper">

                <Mail size={18} />

                <input
                  id="login-email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  autoComplete="username"
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                />

              </div>

            </div>

            {/* PASSWORD */}

            <div className="login-form-group">

              <label htmlFor="login-password">
                Password
              </label>

              <div className="login-input-wrapper">

                <LockKeyhole size={18} />

                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  autoComplete="current-password"
                  onChange={(e) => {
                    setPassword(e.target.value);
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
                    setShowPassword(!showPassword)
                  }
                >

                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />
                  }

                </button>

              </div>

            </div>

            {/* FORGOT PASSWORD */}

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

            {/* ERROR MESSAGE */}

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            {/* SIGN IN BUTTON */}

            <button
              type="submit"
              className="login-submit-btn"
            >
              Sign In to Workspace
              <ArrowRight size={18} />
            </button>

          </form>

          <div className="login-divider"></div>

          {/* SUPPORT INFORMATION */}

          <div className="login-support">

            <Headset size={21} />

            <div>
              <strong>Need assistance?</strong>
              <p>Contact your system administrator.</p>
            </div>

          </div>

          <div className="login-footer">

            <ShieldCheck size={15} />

            <span>WorkSync Enterprise Portal</span>

          </div>

        </div>

      </div>

      {/* COPYRIGHT */}

      <div className="login-copyright">
        © {new Date().getFullYear()} WorkSync.
        All rights reserved.
      </div>

    </div>
  );
}

export default Login;