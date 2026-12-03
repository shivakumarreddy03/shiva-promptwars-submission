import { useState, useEffect, useRef, type ReactNode } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  X,
  Sparkles,
  Loader2,
  Check,
  Bookmark,
  BookOpen,
  ExternalLink,
  RotateCcw,
  Pencil,
  Compass,
} from "lucide-react";
import { useCareer } from "@/contexts/CareerContext";
import { resources, resourceById, type WeeklyPlan } from "@shared/career";
import { toast } from "sonner";
import { Link } from "wouter";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="brand" aria-label="CareerCompass AI dashboard">
      <span className="brand-mark">
        <Compass size={25} strokeWidth={1.8} />
      </span>
      {!compact && (
        <span>
          CareerCompass<span className="brand-ai">AI</span>
          <small>FIND YOUR WAY FORWARD</small>
        </span>
      )}
    </Link>
  );
}
export function Progress({
  value,
  color = "purple",
}: {
  value: number;
  color?: string;
}) {
  return (
    <div
      className={`progress-track ${color}`}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ width: `${value}%` }} />
    </div>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}
export function SectionTitle({
  title,
  link,
  label = "View all",
}: {
  title: string;
  link?: string;
  label?: string;
}) {
  return (
    <div className="section-title">
      <h2>{title}</h2>
      {link && (
        <Link className="text-link" href={link}>
          {label}
          <ArrowRight size={15} />
        </Link>
      )}
    </div>
  );
}
export function Badge({
  children,
  tone = "purple",
}: {
  children: ReactNode;
  tone?: string;
}) {
  return <span className={`badge ${tone}`}>{children}</span>;
}
export function EmptyState({
  title,
  children,
  href,
  label,
}: {
  title: string;
  children: ReactNode;
  href?: string;
  label?: string;
}) {
  return (
    <div className="empty-state">
      <span className="large-icon">
        <Compass size={30} />
      </span>
      <h3>{title}</h3>
      <p>{children}</p>
      {href && (
        <Link className="btn primary" href={href}>
          {label}
          <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}
export function ErrorMessage({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) {
  return (
    <div className="error-message" role="alert">
      <span>{message}</span>
      {retry && (
        <button onClick={retry}>
          <RotateCcw size={14} /> Retry
        </button>
      )}
    </div>
  );
}
export function Modal({
  title,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const dialogRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const focusable = () =>
      Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]'
        ) || []
      );
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key === "Tab") {
        const nodes = focusable();
        if (!nodes.length) return;
        const first = nodes[0],
          last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handler);
    const timer = setTimeout(() => focusable()[0]?.focus(), 0);
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", handler);
      document.body.style.overflow = old;
      previous?.focus();
    };
  }, []);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className={`modal ${wide ? "wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="modal-title">
          <h2>{title}</h2>
          <button
            className="icon-button"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
export function ResourceCard({
  resource,
  compact = false,
}: {
  resource: (typeof resources)[number];
  compact?: boolean;
}) {
  const { state, update } = useCareer();
  const saved = state.savedResources.includes(resource.id);
  return (
    <article className={`resource-card ${compact ? "compact" : ""}`}>
      <div className={`resource-art ${resource.color}`}>
        <div className="resource-art-pattern" />
        <BookOpen size={compact ? 30 : 42} strokeWidth={1.4} />
        <span>{resource.skills[0]}</span>
        <span className="free-label">FREE</span>
      </div>
      <div className="resource-body">
        <div className="resource-meta">
          {resource.provider}
          <button
            className={`icon-button ${saved ? "saved" : ""}`}
            aria-label={`${saved ? "Unsave" : "Save"} ${resource.title}`}
            onClick={() =>
              update(s => ({
                ...s,
                savedResources: saved
                  ? s.savedResources.filter(x => x !== resource.id)
                  : [...s.savedResources, resource.id],
              }))
            }
          >
            <Bookmark size={16} fill={saved ? "currentColor" : "none"} />
          </button>
        </div>
        <h3>
          <a href={resource.url} target="_blank" rel="noreferrer">
            {resource.title}
            <ArrowUpRight size={16} />
          </a>
        </h3>
        {!compact && <p>{resource.description}</p>}
        <div className="resource-bottom">
          <span>{resource.level}</span>
          <span className="dot" />
          <span>{resource.type}</span>
        </div>
      </div>
    </article>
  );
}
export function WeeklyPlanButton({
  className = "btn primary",
  label = "Generate my weekly plan",
}: {
  className?: string;
  label?: string;
}) {
  const { runAI, state, update } = useCareer();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<WeeklyPlan | null>(null);
  const [editing, setEditing] = useState(false);
  const generate = async () => {
    setOpen(true);
    setPending(true);
    setError("");
    try {
      const r = await runAI("weekly");
      if (!r.weeklyPlan)
        throw new Error("No valid weekly plan was returned. Please retry.");
      setDraft(r.weeklyPlan);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not generate your plan."
      );
    } finally {
      setPending(false);
    }
  };
  const accept = () => {
    if (!draft) return;
    update(s => ({ ...s, weeklyPlan: draft }));
    toast.success("Your weekly goals are saved. You’re in control.");
    setOpen(false);
  };
  return (
    <>
      <button className={className} onClick={generate}>
        <Sparkles size={16} />
        {label}
      </button>
      {open && (
        <Modal
          title="Your next week, with direction"
          onClose={() => setOpen(false)}
          wide
        >
          <div className="ai-disclosure">
            <Sparkles size={16} /> Live Gemini · personalised to{" "}
            {state.profile.name}'s saved journey
          </div>
          {pending ? (
            <div className="ai-loading">
              <Loader2 className="spin" size={30} />
              <h3>Connecting the dots for your week…</h3>
              <p>Using your goals, skills and completed milestones.</p>
            </div>
          ) : error ? (
            <ErrorMessage message={error} retry={generate} />
          ) : (
            draft && (
              <div className="plan-draft">
                <p className="muted">
                  A suggested plan, not a decision. Review and make it yours.
                </p>
                <h3>Your three priorities</h3>
                {draft.goals.map((goal, i) => (
                  <div key={i} className="plan-goal">
                    <span>{i + 1}</span>
                    {editing ? (
                      <input
                        aria-label={`Weekly goal ${i + 1}`}
                        value={goal}
                        maxLength={500}
                        onChange={e =>
                          setDraft({
                            ...draft,
                            goals: draft.goals.map((g, j) =>
                              i === j ? e.target.value : g
                            ),
                          })
                        }
                      />
                    ) : (
                      <p>{goal}</p>
                    )}
                  </div>
                ))}
                <h4>Skills to practise</h4>
                <div className="tags">
                  {draft.skills.map(s => (
                    <Badge key={s}>{s}</Badge>
                  ))}
                </div>
                <h4>Put it into practice</h4>
                <p>{draft.activity}</p>
                <h4>Your milestone</h4>
                <p>{draft.milestone}</p>
                <h4>Resources for your week</h4>
                {draft.resourceIds.map(id => {
                  const r = resourceById(id);
                  return r ? (
                    <a
                      key={id}
                      className="resource-link"
                      href={r.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {r.title}
                      <ExternalLink size={14} />
                    </a>
                  ) : null;
                })}
                <blockquote>{draft.motivation}</blockquote>
                <div className="modal-actions">
                  <button
                    className="btn ghost"
                    onClick={() => {
                      setDraft(null);
                      setOpen(false);
                    }}
                  >
                    Reject
                  </button>
                  <button
                    className="btn secondary"
                    onClick={() => setEditing(!editing)}
                  >
                    <Pencil size={15} />
                    {editing ? "Done editing" : "Edit goals"}
                  </button>
                  <button
                    className="btn primary"
                    onClick={accept}
                    disabled={draft.goals.some(g => !g.trim())}
                  >
                    <Check size={16} />
                    Accept plan
                  </button>
                </div>
              </div>
            )
          )}
        </Modal>
      )}
    </>
  );
}
