import { useRef, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Globe2,
  Grid3X3,
  KeyRound,
  LogOut,
  Moon,
  RotateCcw,
  Search,
  Send,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { navigate } from "../../utils";
import { SupplierSidebar } from "./SupplierSidebar";
import { getStoredSupplierLanguage, notifySupplierLanguageChange, supplierText } from "./i18n.js";
import { ProfileInfoRow } from "./shared";

export function SupplierSettingsPage({ theme, onToggleTheme }) {
  const [notice, setNotice] = useState(() => supplierText(getStoredSupplierLanguage(), "Settings loaded."));
  const [preferences, setPreferences] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("woodverse-supplier-settings")) || {
        language: "English",
        timezone: "Asia/Colombo",
        defaultView: "Dashboard",
        autoAssignShipments: true,
        lowStockAlerts: true,
        emailDigest: true,
        smsAlerts: false,
        twoFactor: true,
      };
    } catch {
      return {
        language: "English",
        timezone: "Asia/Colombo",
        defaultView: "Dashboard",
        autoAssignShipments: true,
        lowStockAlerts: true,
        emailDigest: true,
        smsAlerts: false,
        twoFactor: true,
      };
    }
  });
  const [apiKeyVisible, setApiKeyVisible] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [passwordResetSent, setPasswordResetSent] = useState(false);
  const [activeSessions, setActiveSessions] = useState(3);
  const apiKey = "wv_live_supplier_4f8c_91a2_7740";
  const maskedKey = apiKeyVisible ? apiKey : "wv_live_supplier_••••_••••_7740";
  const languageSelectRef = useRef(null);
  const t = (text) => supplierText(preferences.language, text);

  const updatePreference = (key, value) => {
    setPreferences((current) => {
      const next = { ...current, [key]: value };
      try {
        localStorage.setItem("woodverse-supplier-settings", JSON.stringify(next));
      } catch {}
      if (key === "language") {
        notifySupplierLanguageChange(value);
        setNotice(supplierText(value, `${value} language enabled.`));
      } else {
        setNotice(supplierText(next.language, "Preference updated."));
      }
      return next;
    });
  };

  const focusLanguageSelect = () => {
    languageSelectRef.current?.focus();
    setNotice(t("Language selector opened."));
  };

  const sendPasswordReset = () => {
    setPasswordResetSent(true);
    setNotice(t("Password reset link sent to supplier@woodverse.example."));
  };

  const signOutOtherSessions = () => {
    setIsSigningOut(true);
    setTimeout(() => {
      setActiveSessions(1);
      setIsSigningOut(false);
      setNotice(t("All other supplier sessions signed out."));
    }, 450);
  };

  const copyApiKey = async () => {
    try {
      await navigator.clipboard.writeText(apiKey);
      setCopiedKey(true);
      setNotice(t("API key copied."));
      setTimeout(() => setCopiedKey(false), 2000);
    } catch {
      setNotice(t("API key copy unavailable."));
    }
  };

  const saveSettings = (event) => {
    event.preventDefault();
    setIsSaving(true);
    const formData = new FormData(event.currentTarget);
    const next = {
      ...preferences,
      language: formData.get("language"),
      timezone: formData.get("timezone"),
      defaultView: formData.get("defaultView"),
    };
    setPreferences(next);
    try {
      localStorage.setItem("woodverse-supplier-settings", JSON.stringify(next));
    } catch {}
    notifySupplierLanguageChange(next.language);
    setNotice(supplierText(next.language, "Supplier settings saved."));
    setTimeout(() => setIsSaving(false), 1200);
  };

  const resetSettings = () => {
    setIsResetting(true);
    const defaults = {
      language: "English",
      timezone: "Asia/Colombo",
      defaultView: "Dashboard",
      autoAssignShipments: true,
      lowStockAlerts: true,
      emailDigest: true,
      smsAlerts: false,
      twoFactor: true,
    };
    setPreferences(defaults);
    try {
      localStorage.setItem("woodverse-supplier-settings", JSON.stringify(defaults));
    } catch {}
    notifySupplierLanguageChange(defaults.language);
    setNotice("Settings reset to defaults.");
    setTimeout(() => setIsResetting(false), 600);
  };

  const exportSettings = () => {
    setIsExporting(true);
    const blob = new Blob([JSON.stringify(preferences, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "woodverse-supplier-settings.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setNotice(t("Settings export downloaded."));
    setTimeout(() => setIsExporting(false), 1000);
  };

  return (
    <main lang={preferences.language === "Sinhala" ? "si" : "en"} className="min-h-screen bg-[#f7f2e9] text-[#39433f] transition-colors duration-300 dark:bg-[#111816] dark:text-stone-100">
      <div className="grid min-h-screen lg:grid-cols-[256px_minmax(0,1fr)]">
        <SupplierSidebar active="Settings" onUnavailable={(label) => setNotice(`${label} section will be available soon.`)} />

        <section className="min-w-0">
          <header className="flex min-h-16 items-center justify-between gap-3 border-b border-[#cfd4cf] bg-[#fbf8f1]/90 px-6 backdrop-blur dark:border-white/10 dark:bg-[#151d1b]/90 xl:px-10">
            <label className="group flex h-11 w-full max-w-[450px] min-w-0 items-center rounded-md border border-[#c8d0ca] bg-[#f7f3ec] px-3 text-[#7a8480] transition focus-within:border-[#115745] focus-within:ring-2 focus-within:ring-[#115745]/20 dark:border-white/10 dark:bg-[#202b28] dark:text-stone-400 dark:focus-within:border-emerald-400">
              <Search className="h-5 w-5 shrink-0 transition-transform group-focus-within:scale-110" />
              <input className="min-w-0 flex-1 bg-transparent px-3 outline-none dark:text-stone-100" placeholder={t("Search settings...")} />
            </label>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={focusLanguageSelect}
                className="grid h-10 w-10 place-items-center rounded-full text-[#39433f] transition-all duration-200 hover:scale-105 hover:bg-[#eee9df] active:scale-95 dark:text-stone-300 dark:hover:bg-[#202b28]"
                aria-label={t("Language")}
                title={t("Language")}
              >
                <Globe2 className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                className="grid h-10 w-10 place-items-center rounded-full text-[#39433f] transition-all duration-200 hover:scale-105 hover:bg-[#eee9df] active:scale-95 dark:text-stone-300 dark:hover:bg-[#202b28]"
                aria-label={theme === "dark" ? t("Switch to light mode") : t("Switch to dark mode")}
                title={theme === "dark" ? t("Switch to light mode") : t("Switch to dark mode")}
              >
                {theme === "dark" ? <Sun className="h-5 w-5 rotate-0 transition-transform duration-500 hover:rotate-45" /> : <Moon className="h-5 w-5 rotate-0 transition-transform duration-500 hover:-rotate-12" />}
              </button>
              <button
                type="button"
                onClick={() => navigate("/supplier/apps")}
                className="grid h-10 w-10 place-items-center rounded-full text-[#39433f] transition-all duration-200 hover:scale-105 hover:bg-[#eee9df] active:scale-95 dark:text-stone-300 dark:hover:bg-[#202b28]"
                aria-label={t("Apps")}
                title={t("Apps")}
              >
                <Grid3X3 className="h-5 w-5" />
              </button>
            </div>
          </header>

          <div className="mx-auto grid max-w-[1040px] gap-4 px-6 py-9 xl:px-10">
            <section className="grid grid-cols-[minmax(0,1fr)_260px] gap-4 max-lg:grid-cols-1">
              <div className="min-w-0">
                <h1 className="break-words text-4xl font-extrabold leading-tight text-[#115745] dark:text-emerald-200">{t("Settings")}</h1>
                <p className="mt-2 max-w-3xl text-lg leading-relaxed text-[#4d5651] dark:text-stone-300">{t("Configure supplier portal preferences, notifications, automation, security, and connected API access.")}</p>
              </div>
              <article className="group relative overflow-hidden rounded-lg bg-gradient-to-br from-[#2f6757] to-[#1e483d] p-5 text-white shadow-soft transition-all duration-300 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-white/70">{t("Security Status")}</p>
                  {preferences.twoFactor ? (
                    <ShieldCheck className="h-5 w-5 text-emerald-300 transition-transform group-hover:scale-110" />
                  ) : (
                    <ShieldAlert className="h-5 w-5 text-amber-300 transition-transform group-hover:scale-110" />
                  )}
                </div>
                <strong className="mt-3 block text-3xl font-black tracking-tight">{preferences.twoFactor ? t("Strong") : t("Basic")}</strong>
                <p className="mt-2 text-sm text-white/80">{preferences.twoFactor ? t("2FA enabled") : t("Enable 2FA recommended")}</p>
              </article>
            </section>

            <div className="flex items-center gap-2 rounded-md border border-[#cbd7cf] bg-white/75 px-4 py-3 text-sm font-semibold text-[#115745] shadow-sm backdrop-blur transition-all duration-300 dark:border-emerald-300/20 dark:bg-[#202b28]/85 dark:text-emerald-200">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{notice}</span>
            </div>

            <section className="grid grid-cols-[minmax(0,1fr)_320px] gap-4 max-xl:grid-cols-1">
              <div className="grid gap-4">
                <form onSubmit={saveSettings} className="grid gap-4 rounded-lg border border-[#cbd2cd] bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md dark:border-white/10 dark:bg-[#18211f]">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-extrabold text-[#202621] dark:text-stone-100">{t("Portal Preferences")}</h2>
                    <span className="rounded-full bg-[#f4f0e6] px-2.5 py-1 text-xs font-semibold text-[#4d5651] dark:bg-[#202b28] dark:text-stone-400">
                      Auto-sync
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 max-lg:grid-cols-2 max-sm:grid-cols-1">
                    <SettingsSelect inputRef={languageSelectRef} label={t("Language")} name="language" value={preferences.language} options={["English", "Sinhala", "Tamil"]} language={preferences.language} onChange={(value) => updatePreference("language", value)} />
                    <SettingsSelect label={t("Timezone")} name="timezone" value={preferences.timezone} options={["Asia/Colombo", "UTC", "Asia/Dubai"]} language={preferences.language} onChange={(value) => updatePreference("timezone", value)} />
                    <SettingsSelect label={t("Default page")} name="defaultView" value={preferences.defaultView} options={["Dashboard", "Materials", "Shipments", "Vendors"]} language={preferences.language} onChange={(value) => updatePreference("defaultView", value)} />
                  </div>
                  <div className="mt-2 flex justify-end gap-3 max-sm:flex-col">
                    <button
                      type="button"
                      onClick={resetSettings}
                      disabled={isResetting}
                      className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-[#cbd2cd] bg-white px-5 font-bold text-[#39433f] shadow-sm transition-all duration-200 hover:border-[#aeb8b1] hover:bg-[#fbf8f1] hover:shadow active:scale-[0.98] disabled:opacity-60 dark:border-white/10 dark:bg-[#202b28] dark:text-stone-200 dark:hover:bg-[#283632]"
                    >
                      <RotateCcw className={`h-4 w-4 transition-transform duration-500 ${isResetting ? "animate-spin" : "group-hover:-rotate-90"}`} />
                      <span>{t("Reset")}</span>
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#115745] px-6 font-bold text-white shadow-sm transition-all duration-200 hover:bg-[#0c4436] hover:shadow-md active:scale-[0.98] disabled:opacity-80 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                    >
                      {isSaving ? (
                        <>
                          <Check className="h-4 w-4 animate-bounce" />
                          <span>Saved!</span>
                        </>
                      ) : (
                        <>
                          <Check className="h-4 w-4 opacity-70 transition-transform group-hover:scale-125 group-hover:opacity-100" />
                          <span>{t("Save Settings")}</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>

                <section className="grid grid-cols-2 gap-3 max-lg:grid-cols-1">
                  <SettingsToggle title={t("Auto-assign shipments")} detail={t("Create shipment drafts when purchase orders are accepted.")} checked={preferences.autoAssignShipments} onChange={() => updatePreference("autoAssignShipments", !preferences.autoAssignShipments)} />
                  <SettingsToggle title={t("Low stock alerts")} detail={t("Notify operations before inventory reaches reorder threshold.")} checked={preferences.lowStockAlerts} onChange={() => updatePreference("lowStockAlerts", !preferences.lowStockAlerts)} />
                  <SettingsToggle title={t("Email digest")} detail={t("Send a daily summary for orders, materials, payouts, and compliance.")} checked={preferences.emailDigest} onChange={() => updatePreference("emailDigest", !preferences.emailDigest)} />
                  <SettingsToggle title={t("Shipment SMS alerts")} detail={t("Send SMS when shipments are delayed or rerouted.")} checked={preferences.smsAlerts} onChange={() => updatePreference("smsAlerts", !preferences.smsAlerts)} />
                </section>
              </div>

              <aside className="grid h-fit gap-4">
                <article className="rounded-lg border border-[#cbd2cd] bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md dark:border-white/10 dark:bg-[#18211f]">
                  <h2 className="text-xl font-extrabold text-[#115745] dark:text-emerald-200">{t("Security")}</h2>
                  <div className="mt-4 grid gap-3">
                    <SettingsToggle title={t("Two-factor auth")} detail={t("Require verification for payout and profile changes.")} checked={preferences.twoFactor} onChange={() => updatePreference("twoFactor", !preferences.twoFactor)} compact />
                    <ProfileInfoRow label={t("Password reset")} value={passwordResetSent ? t("Sent") : t("Not sent")} />
                    <ProfileInfoRow label={t("Active sessions")} value={String(activeSessions)} />
                    <button
                      type="button"
                      onClick={sendPasswordReset}
                      className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-[#cbd2cd] bg-[#fbf8f1] px-4 font-bold text-[#115745] shadow-sm transition-all duration-200 hover:border-[#115745] hover:bg-emerald-50/50 hover:shadow active:scale-[0.98] dark:border-white/10 dark:bg-[#202b28] dark:text-emerald-200 dark:hover:border-emerald-400 dark:hover:bg-[#283632]"
                    >
                      <Send className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      <span>{t("Send Password Reset")}</span>
                    </button>
                    <button
                      type="button"
                      onClick={signOutOtherSessions}
                      disabled={isSigningOut || activeSessions <= 1}
                      className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#8b5633] px-4 font-bold text-white shadow-sm transition-all duration-200 hover:bg-[#734324] hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <LogOut className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
                      <span>{t("Sign Out Other Sessions")}</span>
                    </button>
                  </div>
                </article>

                <article className="rounded-lg border border-[#cbd2cd] bg-[#e9e5dc] p-5 shadow-sm transition-shadow duration-200 hover:shadow-md dark:border-white/10 dark:bg-[#202b28]">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-extrabold text-[#202621] dark:text-stone-100">{t("API Access")}</h2>
                    <KeyRound className="h-5 w-5 text-[#8b5633] dark:text-amber-400" />
                  </div>
                  <div className="mt-3 grid gap-3 text-sm">
                    <ProfileInfoRow label={t("Socket URL")} value={typeof window !== "undefined" ? window.location.origin : "/"} />
                    <ProfileInfoRow label={t("API key")} value={maskedKey} />
                  </div>
                  <div className="mt-4 grid gap-2.5">
                    <button
                      type="button"
                      onClick={() => setApiKeyVisible((visible) => !visible)}
                      className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-[#cbd2cd] bg-white px-4 font-bold text-[#115745] shadow-sm transition-all duration-200 hover:border-[#115745] hover:bg-[#fbf8f1] hover:shadow active:scale-[0.98] dark:border-white/10 dark:bg-[#18211f] dark:text-emerald-200 dark:hover:bg-[#24312c]"
                    >
                      {apiKeyVisible ? (
                        <>
                          <EyeOff className="h-4 w-4 transition-transform group-hover:scale-110" />
                          <span>{t("Hide API Key")}</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-4 w-4 transition-transform group-hover:scale-110" />
                          <span>{t("Show API Key")}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={copyApiKey}
                      className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-[#cbd2cd] bg-white px-4 font-bold text-[#115745] shadow-sm transition-all duration-200 hover:border-[#115745] hover:bg-[#fbf8f1] hover:shadow active:scale-[0.98] dark:border-white/10 dark:bg-[#18211f] dark:text-emerald-200 dark:hover:bg-[#24312c]"
                    >
                      {copiedKey ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400 animate-bounce" />
                          <span className="text-emerald-700 dark:text-emerald-300">Copied to Clipboard!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 transition-transform group-hover:scale-110" />
                          <span>{t("Copy API Key")}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={exportSettings}
                      disabled={isExporting}
                      className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#115745] px-4 font-bold text-white shadow-sm transition-all duration-200 hover:bg-[#0c4436] hover:shadow-md active:scale-[0.98] disabled:opacity-80 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                    >
                      {isExporting ? (
                        <>
                          <Check className="h-4 w-4 animate-bounce" />
                          <span>Exporting...</span>
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
                          <span>{t("Export Settings")}</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              </aside>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}

export function SettingsSelect({ label, name, value, options, language, onChange, inputRef }) {
  return (
    <label className="grid min-w-0 gap-2">
      <span className="text-sm font-bold text-[#39433f] dark:text-stone-100">{label}</span>
      <select
        ref={inputRef}
        name={name}
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        className="min-h-11 rounded-md border border-[#cbd2cd] bg-[#fbf8f1] px-4 font-medium outline-none transition-all duration-200 focus:border-[#115745] focus:ring-2 focus:ring-[#115745]/20 dark:border-white/10 dark:bg-[#202b28] dark:text-stone-100 dark:focus:border-emerald-400"
      >
        {options.map((option) => (
          <option key={option} value={option}>{supplierText(language, option)}</option>
        ))}
      </select>
    </label>
  );
}

export function SettingsToggle({ title, detail, checked, onChange, compact = false }) {
  return (
    <article className={`group rounded-lg border border-[#cbd2cd] bg-white shadow-sm transition-all duration-200 hover:border-[#aeb8b1] hover:shadow-md dark:border-white/10 dark:bg-[#18211f] dark:hover:border-white/20 ${compact ? "p-4" : "p-3.5"}`}>
      <div className="flex items-start justify-between gap-4">
        <span className="min-w-0 cursor-pointer select-none" onClick={onChange}>
          <strong className="block break-words text-[#202621] transition-colors group-hover:text-[#115745] dark:text-stone-100 dark:group-hover:text-emerald-200">{title}</strong>
          <span className="mt-1 block break-words text-sm leading-relaxed text-[#68716c] dark:text-stone-400">{detail}</span>
        </span>
        <button
          type="button"
          onClick={onChange}
          aria-pressed={checked}
          className={`relative h-7 w-12 shrink-0 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
            checked
              ? "bg-[#115745] ring-[#115745]/30 shadow-inner"
              : "bg-[#cbd2cd] hover:bg-[#b8c1ba] dark:bg-[#39433f] dark:hover:bg-[#48544f]"
          }`}
        >
          <span
            className={`absolute top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-md transition-all duration-300 ease-out ${
              checked ? "left-6 scale-100" : "left-1 scale-95"
            }`}
          >
            {checked && <span className="h-1.5 w-1.5 rounded-full bg-[#115745]" />}
          </span>
        </button>
      </div>
    </article>
  );
}


