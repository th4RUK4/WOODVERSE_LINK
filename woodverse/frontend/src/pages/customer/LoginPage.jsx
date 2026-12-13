import { useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Store,
  Warehouse,
  UserRound,
  Shield,
  Info,
  CheckCircle2,
} from "lucide-react";
import { apiRequest, navigate, getSession, storeAuth, clearAuth } from "../../utils";
import { BrandLogo } from "../../components/BrandLogo";
import { publishAdminEvent } from "../../lib/adminEvents";

const ACCOUNT_TYPES = [
  { id: "customer", label: "Customer", icon: UserRound },
  { id: "vendor", label: "Vendor", icon: Store },
  { id: "supplier", label: "Supplier", icon: Warehouse },
];

const DEMO_ACCOUNTS = [
  { role: "Customer", email: "customer@woodverse.example", pass: "customer123" },
  { role: "Vendor", email: "vendor@woodverse.example", pass: "vendor123" },
  { role: "Supplier", email: "ops@woodverse.example", pass: "TestPass123" },
  { role: "Admin", email: "admin@woodverse.example", pass: "WoodVerse@123" },
];

export function LoginPage({ onAuthSuccess }) {
  const [accountType, setAccountType] = useState(ACCOUNT_TYPES[0].id);
  const [authMode, setAuthMode] = useState("signin");
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [confirmPasswordInput, setConfirmPasswordInput] = useState("");
  const [firstNameInput, setFirstNameInput] = useState("");
  const [lastNameInput, setLastNameInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [registrationDocuments, setRegistrationDocuments] = useState({});
  const [registrationMessage, setRegistrationMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const isRegister = authMode === "register";
  const requiresVerification = accountType === "vendor" || accountType === "supplier";
  const requiredDocuments =
    accountType === "vendor"
      ? [
          ["businessRegistration", "Business Registration Certificate"],
          ["identityDocument", "Owner / Director Identity Document"],
          ["addressProof", "Business Address Proof"],
          ["bankProof", "Bank Account Confirmation"],
        ]
      : [
          ["businessRegistration", "Business Registration Certificate"],
          ["identityDocument", "Owner / Director Identity Document"],
          ["addressProof", "Business Address Proof"],
          ["materialCertificate", "Material Source / Compliance Certificate"],
        ];

  const selectedAccount = ACCOUNT_TYPES.find((item) => item.id === accountType) || ACCOUNT_TYPES[0];

  const handleFillDemo = (demo) => {
    setEmailInput(demo.email);
    setPasswordInput(demo.pass);
    setRegistrationMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    setRegistrationMessage("");

    if (isRegister) {
      const registeredEmail = emailInput.trim().toLowerCase();
      if (requiresVerification && requiredDocuments.some(([id]) => !registrationDocuments[id])) {
        setRegistrationMessage("Upload all required documents before submitting your application.");
        setIsLoading(false);
        return;
      }

      if (passwordInput !== confirmPasswordInput) {
        setRegistrationMessage("Passwords do not match.");
        setIsLoading(false);
        return;
      }

      const fullName = `${firstNameInput} ${lastNameInput}`.trim();

      let created;
      try {
        created = await apiRequest("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({
            email: registeredEmail,
            fullName,
            password: passwordInput,
            role: accountType,
            businessName: fullName,
            documents: requiresVerification
              ? requiredDocuments.map(([id]) => registrationDocuments[id]?.name).filter(Boolean)
              : [],
          }),
        });
      } catch (requestError) {
        setRegistrationMessage(requestError.message || "Registration failed. Please try again.");
        setIsLoading(false);
        return;
      }

      if (requiresVerification) {
        const application = {
          id: `APP-${Date.now()}`,
          type: accountType === "vendor" ? "Vendor" : "Supplier",
          status: "Pending",
          submittedAt: new Date().toISOString(),
          documents: requiredDocuments.map(([id, label]) => ({
            id,
            label,
            fileName: registrationDocuments[id]?.name,
          })),
        };
        const existing = JSON.parse(
          localStorage.getItem("woodverse-registration-applications") || "[]"
        );
        localStorage.setItem(
          "woodverse-registration-applications",
          JSON.stringify([application, ...existing])
        );
      }

      if (created.user.status === "pending_approval") {
        setRegistrationMessage(
          "Account created. It is pending admin approval, so you can sign in once it is approved."
        );
        setAuthMode("signin");
        setIsLoading(false);
        return;
      }

      storeAuth(created);
      publishAdminEvent(
        accountType === "customer"
          ? "Customer"
          : accountType === "vendor"
          ? "Vendor"
          : "Supplier",
        `${selectedAccount.label} registration received`,
        `${registeredEmail} created a ${selectedAccount.label.toLowerCase()} account${
          requiresVerification ? " with documents pending admin approval" : ""
        }.`,
        requiresVerification ? "High" : "Normal"
      );
      onAuthSuccess?.();
      navigate(
        accountType === "customer"
          ? "/"
          : accountType === "vendor"
          ? "/vendor-dashboard"
          : "/supplier"
      );
      setIsLoading(false);
      return;
    }

    // Sign in flow
    const signInEmail = emailInput.trim().toLowerCase();
    const signInPassword = passwordInput;
    const rememberMe = event.currentTarget.rememberMe?.checked ?? false;

    let session;
    try {
      session = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: signInEmail, password: signInPassword, rememberMe }),
      });
    } catch (requestError) {
      clearAuth();
      setRegistrationMessage(requestError.message || "Sign in failed. Please try again.");
      setIsLoading(false);
      return;
    }

    storeAuth(session);
    onAuthSuccess?.();

    // Respect next URL parameter or route to role home
    const nextPath = new URLSearchParams(window.location.search).get("next");
    const role = session?.user?.role || getSession()?.role;
    const home =
      role === "vendor"
        ? "/vendor-dashboard"
        : role === "supplier"
        ? "/supplier"
        : role === "admin"
        ? "/admin"
        : "/";

    navigate(nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : home);
    setIsLoading(false);
  };

  return (
    <AuthShell>
      <form
        onSubmit={handleSubmit}
        className="flex min-h-[720px] flex-col justify-between px-8 py-10 sm:px-12 sm:py-12"
      >
        <div>
          {/* Brand Logo & Back to Shop */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="group inline-flex items-center gap-2 focus:outline-none"
            >
              <BrandLogo
                imageClassName="h-9 w-9"
                textClassName="text-2xl font-black text-[#164f40] dark:text-emerald-400 tracking-tight"
              />
            </button>
          </div>

          {/* Mode Switcher: Segmented Control matching reference design */}
          <div
            role="tablist"
            aria-label="Authentication Options"
            className="mt-6 flex rounded-2xl border border-slate-200/70 bg-[#eceef1] p-1.5 shadow-inner dark:border-white/10 dark:bg-[#192420]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isRegister}
              onClick={() => {
                setAuthMode("signin");
                setRegistrationMessage("");
              }}
              className={`flex-1 rounded-xl py-2.5 text-xs font-semibold transition-all duration-200 ${
                !isRegister
                  ? "bg-white text-[#253243] shadow-[0_2px_5px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#25352f] dark:text-emerald-100"
                  : "bg-transparent text-[#5a6878] hover:text-[#253243] dark:text-stone-400 dark:hover:text-stone-100"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegister}
              onClick={() => {
                setAuthMode("register");
                setRegistrationMessage("");
              }}
              className={`flex-1 rounded-xl py-2.5 text-xs font-semibold transition-all duration-200 ${
                isRegister
                  ? "bg-white text-[#253243] shadow-[0_2px_5px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] dark:bg-[#25352f] dark:text-emerald-100"
                  : "bg-transparent text-[#5a6878] hover:text-[#253243] dark:text-stone-400 dark:hover:text-stone-100"
              }`}
            >
              Create Account
            </button>
          </div>

          {/* Header Title & Subtitle */}
          <div className="mt-6">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#151d28] dark:text-stone-100">
              {isRegister ? "Create Your Account" : "Welcome Back"}
            </h1>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-stone-400">
              {isRegister
                ? "Join WoodVerse to discover local artisan timber and manage your orders."
                : `Sign in to access your orders, saved collections, or maker dashboard.`}
            </p>
          </div>

          {/* Registration / Error Alert Message */}
          {registrationMessage && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 p-3 text-xs text-amber-900 shadow-sm dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
              <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <p className="font-semibold leading-relaxed">{registrationMessage}</p>
            </div>
          )}

          {/* Registration Mode: Account Type Selector & Fields */}
          {isRegister ? (
            <div className="mt-6 space-y-4">
              <fieldset>
                <legend className="mb-2 text-xs font-bold text-slate-700 dark:text-stone-300">
                  Account Type
                </legend>
                <div className="grid grid-cols-3 gap-2">
                  {ACCOUNT_TYPES.map((item) => {
                    const Icon = item.icon;
                    const selected = accountType === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setAccountType(item.id)}
                        className={`flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-xl border p-2 text-center transition-all ${
                          selected
                            ? "border-[#164f40] bg-[#edf6ef] text-[#164f40] shadow-sm dark:border-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-300 font-bold"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-stone-800 dark:bg-stone-900/60 dark:text-stone-400"
                        }`}
                        aria-pressed={selected}
                      >
                        <Icon className="h-4 w-4" />
                        <span className="text-xs">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
                <AuthField
                  id="firstName"
                  name="firstName"
                  label="First Name"
                  placeholder="First name"
                  value={firstNameInput}
                  onChange={(e) => setFirstNameInput(e.target.value)}
                  autoComplete="given-name"
                  required
                />
                <AuthField
                  id="lastName"
                  name="lastName"
                  label="Last Name"
                  placeholder="Last name"
                  value={lastNameInput}
                  onChange={(e) => setLastNameInput(e.target.value)}
                  autoComplete="family-name"
                  required
                />
              </div>

              <AuthField
                id="email"
                name="email"
                label="Email Address"
                placeholder="name@company.com"
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                autoComplete="email"
                icon={Mail}
                required
              />

              <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
                <AuthField
                  id="password"
                  name="password"
                  label="Password"
                  placeholder="••••••••"
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  autoComplete="new-password"
                  icon={Lock}
                  required
                />
                <AuthField
                  id="confirmPassword"
                  name="confirmPassword"
                  label="Confirm Password"
                  placeholder="••••••••"
                  type="password"
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  autoComplete="new-password"
                  icon={Lock}
                  required
                />
              </div>

              {requiresVerification && (
                <fieldset className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-4 dark:border-amber-900/40 dark:bg-amber-950/20">
                  <legend className="px-1 text-xs font-bold text-[#164f40] dark:text-emerald-400">
                    Required verification documents
                  </legend>
                  <p className="mt-1 text-xs text-slate-500 dark:text-stone-400">
                    Upload certificates to verify your maker / business account with our admin team.
                  </p>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {requiredDocuments.map(([id, label]) => (
                      <label key={id} className="grid gap-1 text-xs font-semibold text-slate-700 dark:text-stone-300">
                        <span className="truncate">{label}</span>
                        <input
                          required
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={(e) =>
                            setRegistrationDocuments((prev) => ({
                              ...prev,
                              [id]: e.target.files?.[0] || null,
                            }))
                          }
                          className="rounded-lg border border-slate-200 bg-white p-1.5 text-xs text-slate-600 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300"
                        />
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              <label className="flex items-start gap-2.5 pt-1 text-xs text-slate-600 dark:text-stone-400">
                <input
                  required
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#164f40]"
                />
                <span>
                  I agree to the{" "}
                  <button
                    type="button"
                    onClick={() => window.alert("Terms and Conditions: WoodVerse crafts sustainable Sri Lankan furniture with certified timber.")}
                    className="font-semibold text-[#164f40] underline hover:text-[#0d3329] dark:text-emerald-400"
                  >
                    Terms
                  </button>{" "}
                  and{" "}
                  <button
                    type="button"
                    onClick={() => window.alert("Privacy Policy: Your data is secure and strictly used for order processing.")}
                    className="font-semibold text-[#164f40] underline hover:text-[#0d3329] dark:text-emerald-400"
                  >
                    Privacy Policy
                  </button>
                  .
                </span>
              </label>
            </div>
          ) : (
            /* Sign In Mode */
            <div className="mt-6 space-y-4">
              <AuthField
                id="email"
                name="email"
                label="Email Address"
                placeholder="name@company.com"
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                autoComplete="email"
                icon={Mail}
                required
              />

              <AuthField
                id="password"
                name="password"
                label="Password"
                placeholder="••••••••"
                type={showPassword ? "text" : "password"}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                autoComplete="current-password"
                icon={Lock}
                trailingIcon={showPassword ? EyeOff : Eye}
                trailingAction={() => setShowPassword(!showPassword)}
                trailingAriaLabel={showPassword ? "Hide password" : "Show password"}
                required
              />

              <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                <label className="flex items-center gap-2 text-slate-600 dark:text-stone-400">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    id="rememberMe"
                    className="h-4 w-4 rounded border-slate-300 accent-[#164f40]"
                  />
                  <span>Remember device for 30 days</span>
                </label>
                <button
                  type="button"
                  onClick={() => navigate("/forgot-password")}
                  className="font-semibold text-[#164f40] hover:underline dark:text-emerald-400"
                >
                  Forgot password?
                </button>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#164f40] px-5 text-sm font-bold text-white shadow-sm transition-all duration-200 hover:bg-[#114034] active:scale-[0.99] disabled:opacity-60 dark:bg-[#206f5c] dark:hover:bg-[#164f40]"
          >
            <span>{isLoading ? "Please wait..." : isRegister ? "Create Account" : "Sign In"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          {/* Discrete Demo Quick-Fill Bar */}
          {!isRegister && (
            <div className="mt-6 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-stone-800 dark:bg-stone-900/40">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-stone-500">
                Quick Demo Fill
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {DEMO_ACCOUNTS.map((demo) => (
                  <button
                    key={demo.role}
                    type="button"
                    onClick={() => handleFillDemo(demo)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 hover:text-[#164f40] dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
                  >
                    {demo.role}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-8 pt-4 border-t border-slate-100 dark:border-stone-800/80 text-center text-xs text-slate-400 dark:text-stone-500">
          © 2026 WoodVerse Sri Lanka. Built for sustainable timber craftsmanship.
        </footer>
      </form>
    </AuthShell>
  );
}

export function AuthShell({ children }) {
  return (
    <main className="grid min-h-screen place-items-center bg-[#fbf9f5] px-4 py-8 text-[#151d28] dark:bg-[#0e1311] dark:text-stone-100 sm:px-6 lg:px-8">
      <section className="grid w-full max-w-[1080px] grid-cols-1 overflow-hidden rounded-3xl border border-stone-200/80 bg-white shadow-[0_12px_40px_rgba(0,0,0,0.06)] dark:border-white/10 dark:bg-[#161d19] lg:grid-cols-[minmax(380px,500px)_1fr]">
        {children}
        <aside className="relative hidden min-h-[720px] overflow-hidden bg-[#203b31] lg:block">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url('/assets/auth-plant-table.webp')` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0e1f1a]/90 via-[#0e1f1a]/30 to-transparent" />
          <article className="absolute bottom-8 left-8 right-8 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl bg-white/90 p-6 shadow-xl backdrop-blur-md dark:bg-stone-900/90">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#edf6ef] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-[#164f40] dark:bg-emerald-950/60 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Masterpiece Series
              </span>
              <h2 className="mt-2 text-lg font-bold text-[#151d28] dark:text-white">
                Sustainable Teak Living Set
              </h2>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-stone-300">
                Handcrafted in Moratuwa using Grade-A reclaimed timber. A blend of Sri Lankan heritage and contemporary comfort.
              </p>
            </div>
            <div className="rounded-xl bg-[#164f40] px-3.5 py-2.5 text-center font-extrabold text-white shadow-sm dark:bg-[#206f5c]">
              <span className="block text-[10px] uppercase tracking-wider text-emerald-200">LKR</span>
              <strong className="text-xl leading-none">185k</strong>
            </div>
          </article>
        </aside>
      </section>
    </main>
  );
}

export function AuthField({
  id,
  name,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  autoComplete,
  icon: Icon,
  trailingIcon: TrailingIcon,
  trailingAction,
  trailingAriaLabel,
  required,
  className = "",
}) {
  return (
    <div className={`grid gap-1.5 ${className}`}>
      <label htmlFor={id} className="block text-xs font-bold text-slate-700 dark:text-stone-300">
        {label}
      </label>
      <div className="relative flex min-h-[46px] items-center rounded-xl border border-slate-200 bg-white px-3.5 shadow-sm transition focus-within:border-[#164f40] focus-within:ring-2 focus-within:ring-[#164f40]/20 dark:border-stone-700 dark:bg-stone-900/80">
        {Icon && <Icon className="mr-2.5 h-4 w-4 shrink-0 text-slate-400 dark:text-stone-500" />}
        <input
          id={id}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          className="min-w-0 flex-1 bg-transparent text-sm text-[#151d28] outline-none placeholder:text-slate-400 dark:text-stone-100 dark:placeholder:text-stone-500"
        />
        {TrailingIcon && (
          <button
            type="button"
            onClick={trailingAction}
            aria-label={trailingAriaLabel}
            className="ml-2 shrink-0 text-slate-400 hover:text-slate-600 focus:outline-none dark:text-stone-500 dark:hover:text-stone-300"
          >
            <TrailingIcon className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}

export default LoginPage;
