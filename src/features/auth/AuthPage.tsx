export function AuthPage() {
  return (
    <div className="auth-page">
      <div className="auth-brand">
        <img src="/FORGE_OS_FINAL_LOGO.png" alt="ForgeOS" />
        <p>Forge better software.</p>
      </div>

      <div className="auth-card panel">
        <div className="eyebrow">Welcome back</div>
        <h1>Sign in to ForgeOS</h1>
        <p>Continue to your engineering workspace.</p>

        <button className="oauth-button">
          Continue with Google
        </button>

        <button className="oauth-button">
          Continue with GitHub
        </button>

        <div className="or-divider">
          <span>or continue with email</span>
        </div>

        <label>
          Email address
          <input
            type="email"
            placeholder="you@company.com"
          />
        </label>

        <label>
          Password
          <input
            type="password"
            placeholder="Enter your password"
          />
        </label>

        <button className="primary-button full-button">
          Sign in
        </button>

        <div className="auth-footer">
          <span>Don't have an account?</span>
          <button className="text-button">
            Create one
          </button>
        </div>
      </div>

      <small className="auth-disclaimer">
        ForgeOS preview · Authentication connects to your organization's
        identity provider in production.
      </small>
    </div>
  );
}