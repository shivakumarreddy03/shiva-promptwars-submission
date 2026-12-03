import { useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  Compass,
  Route,
  BookOpen,
  FolderCode,
  BriefcaseBusiness,
  Sparkles,
  UserRound,
  ArrowUpRight,
  ChevronDown,
  Menu,
  X,
  CircleHelp,
  LogOut,
  Check,
  PanelLeftClose,
  ShieldCheck,
} from "lucide-react";
import { useCareer } from "@/contexts/CareerContext";
import { Logo, Modal, WeeklyPlanButton, ErrorMessage } from "./UI";
const nav = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/discover", label: "Discover Careers", icon: Compass },
  { path: "/roadmap", label: "My Roadmap", icon: Route },
  { path: "/learn", label: "Learn & Upskill", icon: BookOpen },
  { path: "/projects", label: "Projects", icon: FolderCode },
  { path: "/opportunities", label: "Opportunities", icon: BriefcaseBusiness },
  { path: "/agent", label: "AI Career Agent", icon: Sparkles },
  { path: "/profile", label: "My Profile", icon: UserRound },
];
export default function Shell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const {
    state,
    demo,
    user,
    enterAccount,
    enterDemo,
    logout,
    saveStatus,
    saveError,
    retrySave,
    loading,
  } = useCareer();
  const [mobile, setMobile] = useState(false);
  const [account, setAccount] = useState(false);
  const [help, setHelp] = useState(false);
  const title = nav.find(n => n.path === location)?.label || "Dashboard";
  return (
    <div className="app-shell">
      {mobile && (
        <button
          className="sidebar-scrim"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={`sidebar ${mobile ? "open" : ""}`}>
        <div className="sidebar-brand">
          <Logo />
          <button
            className="icon-button mobile-only"
            aria-label="Close navigation"
            onClick={() => setMobile(false)}
          >
            <X size={20} />
          </button>
        </div>
        <div className="workspace-label">YOUR WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {nav.map(({ path, label, icon: Icon }) => (
            <Link
              key={path}
              href={path}
              onClick={() => setMobile(false)}
              className={`nav-item ${location === path ? "active" : ""}`}
            >
              <Icon size={19} strokeWidth={location === path ? 2 : 1.7} />
              <span>{label}</span>
              {path === "/agent" && <span className="new-label">AI</span>}
              {location === path && <span className="nav-active-dot" />}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-promo">
            <span className="promo-icon">
              <Sparkles size={20} />
            </span>
            <h3>
              A little guidance.
              <br />A big difference.
            </h3>
            <p>
              Your AI companion is here
              <br />
              for every next step.
            </p>
            <Link href="/agent" onClick={() => setMobile(false)}>
              Let’s talk about your future
              <ArrowUpRight size={15} />
            </Link>
          </div>
          <button className="help-link" onClick={() => setHelp(true)}>
            <CircleHelp size={17} /> Help & getting started
            <ArrowUpRight size={14} />
          </button>
          <div className="account-area">
            <button
              className="account-button"
              aria-expanded={account}
              onClick={() => setAccount(!account)}
            >
              <span className="avatar">{state.profile.name.charAt(0)}</span>
              <span>
                <strong>{state.profile.name}</strong>
                <small>
                  {demo ? "Demo student account" : "Personal workspace"}
                </small>
              </span>
              <ChevronDown size={16} />
            </button>
            {account && (
              <div className="account-menu">
                <Link href="/profile" onClick={() => setAccount(false)}>
                  <UserRound size={15} />
                  My profile
                </Link>
                {demo ? (
                  <button
                    onClick={() => {
                      setAccount(false);
                      enterAccount();
                    }}
                  >
                    <ShieldCheck size={15} />
                    {user
                      ? "Open my private account"
                      : "Sign in / create account"}
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        setAccount(false);
                        enterDemo();
                      }}
                    >
                      <Compass size={15} />
                      Switch to local demo
                    </button>
                    <button
                      onClick={() => {
                        setAccount(false);
                        void logout();
                      }}
                    >
                      <LogOut size={15} />
                      Sign out
                    </button>
                  </>
                )}
                <Link href="/home" onClick={() => setAccount(false)}>
                  <ArrowUpRight size={15} />
                  Visit homepage
                </Link>
              </div>
            )}
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-only"
              aria-label="Open navigation"
              onClick={() => setMobile(true)}
            >
              <Menu size={21} />
            </button>
            <span className="desktop-only topbar-panel">
              <PanelLeftClose size={18} />
            </span>
            <span className="breadcrumb">
              Your workspace <span>/</span>
              <strong>{title}</strong>
            </span>
          </div>
          <div className="topbar-right">
            <span className="save-indicator desktop-only">
              <Check size={13} />
              {saveStatus}
            </span>
            {demo ? (
              <button className="demo-pill" onClick={enterAccount}>
                <span />
                Demo mode
                <ArrowUpRight size={12} />
              </button>
            ) : (
              <span className="private-pill">
                <ShieldCheck size={13} />
                Private account
              </span>
            )}
            <Link
              className="topbar-avatar"
              href="/profile"
              aria-label="Open your profile"
            >
              {state.profile.name.charAt(0)}
            </Link>
          </div>
        </header>
        <main className="main-content">
          {saveError && <ErrorMessage message={saveError} retry={retrySave} />}{" "}
          {!demo && !user && !loading ? (
            <div className="auth-gate card">
              <ShieldCheck size={42} />
              <h1>Your own path starts here.</h1>
              <p>
                Sign in securely to create your student profile and keep your
                career journey private across devices.
              </p>
              <button className="btn primary" onClick={enterAccount}>
                Sign in / create account
                <ArrowUpRight size={17} />
              </button>
              <button className="btn secondary" onClick={enterDemo}>
                Continue with Ananya’s local demo
              </button>
              <small>
                Managed secure sign-in. No Firebase project is configured.
              </small>
            </div>
          ) : loading ? (
            <div className="page-loading">
              <div className="loading-ring" />
              Loading your journey…
            </div>
          ) : !demo && saveStatus === "Loading failed" ? (
            <div className="auth-gate card">
              <ShieldCheck size={42} />
              <h1>Let’s reconnect to your journey.</h1>
              <p>
                Your saved data could not be loaded. Editing is paused so an
                empty profile never replaces your existing progress.
              </p>
              <button className="btn primary" onClick={retrySave}>
                Retry loading
              </button>
              <button className="btn secondary" onClick={enterDemo}>
                Explore the separate local demo
              </button>
            </div>
          ) : (
            children
          )}
          <footer className="app-footer">
            <span>Small steps. A clearer future.</span>
            <span>
              {demo
                ? "Sample student data · progress saved on this browser"
                : "Your journey is private and saved securely"}
              <span className="footer-dot" />
              CareerCompass AI
            </span>
          </footer>
        </main>
      </div>
      {help && (
        <Modal
          title="A clearer path, one step at a time"
          onClose={() => setHelp(false)}
        >
          <div className="help-content">
            <p>
              You’re exploring CareerCompass AI
              {demo ? " as Ananya, our sample student" : ""}. Start with
              Discover Careers, choose a direction, and turn it into an
              actionable roadmap.
            </p>
            <h3>Your first three steps</h3>
            <ol>
              <li>Complete the eight-question interest reflection.</li>
              <li>Review Gemini’s suggestions and select a career yourself.</li>
              <li>
                Generate a roadmap, then complete your first learning activity.
              </li>
            </ol>
            <p>
              Demo changes stay in this browser. Sign in to create a separate
              private profile. Gemini requests send your profile and learning
              progress to the AI provider. Don’t share sensitive information.
            </p>
            <p>
              Interest suggestions are guidance, not scientific aptitude results
              or guaranteed predictions. Readiness is your roadmap completion,
              not a measure of employability.
            </p>
            <WeeklyPlanButton />
          </div>
        </Modal>
      )}
    </div>
  );
}
