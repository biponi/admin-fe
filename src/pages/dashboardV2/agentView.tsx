import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { navItems } from "../../utils/navItem";
import useLoginAuth from "../auth/hooks/useLoginAuth";
import useRoleCheck from "../auth/hooks/useRoleCheck";
import { ChevronRight, Activity, LayoutGrid } from "lucide-react";
import MainView from "@/coreComponents/mainView";
import { PageLoader } from "@/components/loaders";
import { useIsDarkMode } from "@/hooks/use-dark-mode";

interface PageCard {
  title: string;
  url: string;
  icon: React.ReactNode;
  isActive: boolean;
  id: string;
}

const AgentView: React.FC = () => {
  const { user } = useLoginAuth();
  const { hasRequiredPermission } = useRoleCheck();
  const pathName = useLocation().pathname;
  const navigate = useNavigate();
  const isDark = useIsDarkMode();

  const filteredNavItems: PageCard[] = navItems
    .filter(
      (nav) =>
        nav.active &&
        nav.id !== "home" &&
        hasRequiredPermission(nav.id, "view"),
    )
    .map((item) => ({
      title: item.title,
      url: item.link,
      icon: item.icon,
      isActive: pathName.includes(item.link),
      id: item.id,
    }));

  if (!user) {
    return (
      <MainView title='Dashboard'>
        <PageLoader domain='analytics' text='Loading Dashboard' />
      </MainView>
    );
  }

  return (
    <MainView title='Dashboard'>
      <div
        className='rounded-none md:rounded-2xl'
        style={style("root", isDark)}>
        {/* Ambient blobs */}
        <div style={{ ...styles.blob, ...styles.blob1 }} />
        <div style={{ ...styles.blob, ...styles.blob2 }} />
        <div style={{ ...styles.blob, ...styles.blob3 }} />

        <div className='px-4 py-2 md:px-6 md:py-4' style={styles.inner}>
          {/* ── Header ── */}
          <div style={styles.headerRow}>
            <div style={styles.headerLeft}>
              <div
                className='hidden md:block'
                style={style("headerIconWrap", isDark)}>
                <Activity size={20} color='#6366f1' />
              </div>
              <div>
                <h1 style={style("headerTitle", isDark)}>
                  Welcome back,{" "}
                  <span className='font-bold text-2xl text-blue-600 dark:text-blue-400'>
                    {user?.name || "Agent"}
                  </span>
                </h1>
                <p style={style("headerSub", isDark)}>
                  Access your available modules and manage your tasks
                </p>
              </div>
            </div>
          </div>

          {/* ── Summary strip ── */}
          <div className='grid grid-cols-2 gap-2 md:gap-4 md:grid-cols-3'>
            <StatPill
              color='#6366f1'
              dotColor='rgba(99,102,241,0.7)'
              value={filteredNavItems.length}
              label='Available modules'
              isDark={isDark}
            />
            <StatPill
              color='#059669'
              dotColor='rgba(16,185,129,0.7)'
              value={filteredNavItems.filter((i) => i.isActive).length}
              label='Currently active'
              isDark={isDark}
            />
            <StatPill
              color='#7c3aed'
              dotColor='rgba(124,58,237,0.7)'
              value={user?.role || "Agent"}
              label='Your access level'
              truncate
              classNames=' col-span-2 md:col-span-1'
              isDark={isDark}
            />
          </div>

          {/* ── Cards ── */}
          {filteredNavItems.length === 0 ? (
            <div style={style("emptyCard", isDark)}>
              <div style={styles.emptyIconWrap}>
                <LayoutGrid size={28} color='rgba(99,102,241,0.35)' />
              </div>
              <h3 style={style("emptyTitle", isDark)}>No modules available</h3>
              <p style={style("emptySub", isDark)}>
                You don't have access to any modules yet. Contact your
                administrator to get the necessary permissions.
              </p>
            </div>
          ) : (
            <div className='grid grid-cols-2 md:grid-cols-4 gap-4 '>
              {filteredNavItems.map((item) => (
                <ModuleCard
                  key={item.id}
                  item={item}
                  onClick={() => navigate(item.url)}
                  isDark={isDark}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </MainView>
  );
};

/* ─────────────────────────────────────────
   Sub-components
───────────────────────────────────────── */

const StatPill: React.FC<{
  color: string;
  dotColor: string;
  value: string | number;
  label: string;
  truncate?: boolean;
  classNames?: string;
  isDark: boolean;
}> = ({ color, dotColor, value, label, truncate, classNames = "", isDark }) => (
  <div className={classNames} style={style("statPill", isDark)}>
    <div style={{ ...styles.statDot, background: dotColor }} />
    <div style={{ minWidth: 0 }}>
      <p
        style={{
          ...styles.statValue,
          color,
          ...(truncate
            ? {
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }
            : {}),
        }}>
        {value}
      </p>
      <p style={style("statLabel", isDark)}>{label}</p>
    </div>
  </div>
);

const ModuleCard: React.FC<{
  item: PageCard;
  onClick: () => void;
  isDark: boolean;
}> = ({ item, onClick, isDark }) => {
  const [hovered, setHovered] = React.useState(false);

  return (
    <div
      style={{
        ...style("moduleCard", isDark),
        ...(item.isActive ? styles.moduleCardActive : {}),
        ...(hovered ? style("moduleCardHovered", isDark) : {}),
      }}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}>
      {/* Active pulse dot */}
      {item.isActive && <div style={styles.activeDot} />}

      {/* Icon */}
      <div
        style={{
          ...styles.moduleIconWrap,
          ...(hovered ? styles.moduleIconWrapHovered : {}),
        }}>
        {React.cloneElement(item.icon as React.ReactElement, {
          style: { width: 22, height: 22, color: "#71717a" },
        })}
      </div>

      {/* Content */}
      <div style={styles.moduleContent}>
        <h3 style={style("moduleTitle", isDark)}>{item.title}</h3>
        <p style={style("moduleSub", isDark)}>
          Manage {item.title.toLowerCase()} tasks and data
        </p>
      </div>

      {/* Arrow */}
      <div
        style={{
          ...styles.arrowWrap,
          ...(hovered ? styles.arrowWrapVisible : {}),
        }}>
        <ChevronRight size={16} color='#a1a1aa' />
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────
   Styles
───────────────────────────────────────── */

const styles: Record<string, React.CSSProperties> = {
  root: {
    position: "relative",
    minHeight: "100vh",
    background:
      "linear-gradient(135deg, #eef2ff 0%, #f0fdf4 50%, #faf5ff 100%)",
    overflow: "hidden",
  },

  blob: {
    position: "absolute",
    borderRadius: "50%",
    filter: "blur(70px)",
    pointerEvents: "none",
    zIndex: 0,
  },
  blob1: {
    width: 420,
    height: 420,
    background: "rgba(99,102,241,0.15)",
    top: -120,
    right: -80,
  },
  blob2: {
    width: 300,
    height: 300,
    background: "rgba(16,185,129,0.10)",
    bottom: 60,
    left: -60,
  },
  blob3: {
    width: 260,
    height: 260,
    background: "rgba(124,58,237,0.09)",
    top: "40%",
    right: "15%",
  },

  inner: {
    position: "relative",
    zIndex: 1,
    maxWidth: 1200,
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "1.5rem",
  },

  /* Header */
  headerRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
  },
  headerLeft: { display: "flex", alignItems: "center", gap: 14 },
  headerIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    background: "rgba(255,255,255,0.65)",
    border: "1px solid rgba(255,255,255,0.9)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 14px rgba(99,102,241,0.15)",
    flexShrink: 0,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 600,
    color: "#1e1b4b",
    margin: 0,
    lineHeight: 1.3,
  },
  headerSub: {
    fontSize: 13,
    color: "#6b7280",
    margin: "2px 0 0",
  },

  /* Stat pills */

  statPill: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "12px 16px",
    background: "rgba(255,255,255,0.60)",
    border: "1px solid rgba(255,255,255,0.85)",
    borderRadius: 16,
    backdropFilter: "blur(16px) saturate(1.5)",
    WebkitBackdropFilter: "blur(16px) saturate(1.5)",
    boxShadow:
      "0 2px 12px rgba(99,102,241,0.07), inset 0 1px 0 rgba(255,255,255,0.8)",
  },
  statDot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    flexShrink: 0,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 600,
    lineHeight: 1,
    margin: 0,
  },
  statLabel: {
    fontSize: 11,
    color: "#9ca3af",
    margin: "3px 0 0",
    fontWeight: 500,
  },

  /* Empty state */
  emptyCard: {
    textAlign: "center",
    padding: "4rem 2rem",
    background: "rgba(255,255,255,0.55)",
    border: "1px solid rgba(255,255,255,0.82)",
    borderRadius: 24,
    backdropFilter: "blur(18px) saturate(1.5)",
    WebkitBackdropFilter: "blur(18px) saturate(1.5)",
    boxShadow: "0 4px 24px rgba(99,102,241,0.07)",
  },
  emptyIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 18,
    background: "rgba(99,102,241,0.07)",
    border: "1px solid rgba(99,102,241,0.12)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 1rem",
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: 600,
    color: "#374151",
    margin: "0 0 6px",
  },
  emptySub: {
    fontSize: 13,
    color: "#9ca3af",
    maxWidth: 380,
    margin: "0 auto",
    lineHeight: 1.6,
  },

  /* Module card grid */
  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
    gap: 16,
  },

  moduleCard: {
    position: "relative",
    padding: "1.25rem",
    background: "rgba(255,255,255,0.55)",
    border: "0px solid rgba(255,255,255,0.82)",
    borderRadius: 16,
    backdropFilter: "blur(18px) saturate(1.6)",
    WebkitBackdropFilter: "blur(18px) saturate(1.6)",
    boxShadow: "0 2px 12px rgba(113,113,122,0.07)",
    cursor: "pointer",
    overflow: "hidden",
    transition: "transform 0.2s, box-shadow 0.2s, background 0.2s",
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  moduleCardActive: {
    border: "1px solid rgba(113,113,122,0.35)",
    boxShadow:
      "0 4px 20px rgba(113,113,122,0.14), 0 0 0 3px rgba(113,113,122,0.08)",
  },
  moduleCardHovered: {
    transform: "translateY(-3px) scale(1.01)",
    background: "rgba(255,255,255,0.75)",
    boxShadow: "0 8px 28px rgba(113,113,122,0.14)",
  },

  activeDot: {
    position: "absolute",
    top: 14,
    right: 14,
    width: 8,
    height: 8,
    borderRadius: "50%",
    background: "#71717a",
    boxShadow: "0 0 0 3px rgba(113,113,122,0.2)",
    animation: "pulse 2s infinite",
  },

  moduleIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 14,
    background: "rgba(113,113,122,0.09)",
    border: "1px solid rgba(113,113,122,0.14)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "transform 0.2s, background 0.2s",
    flexShrink: 0,
  },
  moduleIconWrapHovered: {
    background: "rgba(113,113,122,0.15)",
    transform: "scale(1.08)",
  },

  moduleContent: { flex: 1 },
  moduleTitle: {
    fontSize: 14,
    fontWeight: 600,
    color: "#1e1b4b",
    margin: "0 0 4px",
    lineHeight: 1.3,
  },
  moduleSub: {
    fontSize: 12,
    color: "#9ca3af",
    margin: 0,
    lineHeight: 1.5,
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  } as React.CSSProperties,

  arrowWrap: {
    position: "absolute",
    bottom: 14,
    right: 14,
    opacity: 0,
    transform: "translateX(6px)",
    transition: "opacity 0.2s, transform 0.2s",
  },
  arrowWrapVisible: {
    opacity: 1,
    transform: "translateX(0)",
  },
};

/* Dark-mode overrides — these are plain inline styles (glassmorphism cards
   can't read Tailwind `dark:` classes), so pick the variant in JS instead.
   Background tracks the app's own dark theme background (hsl(0 0% 7%) /
   #121212), not a tinted gradient — only accent colors (indigo/emerald/
   violet) keep their hue. */
const darkStyles: Partial<Record<keyof typeof styles, React.CSSProperties>> = {
  root: {
    background: "#121212",
  },
  headerIconWrap: {
    background: "rgba(255,255,255,0.06)",
    border: "0px solid rgba(255,255,255,0.1)",
  },
  headerTitle: { color: "#FAFAFA" },
  headerSub: { color: "#A6A6A6" },
  statPill: {
    background: "rgba(255,255,255,0.05)",
    border: "0px solid rgba(255,255,255,0.08)",
  },
  statLabel: { color: "#A6A6A6" },
  emptyCard: {
    background: "rgba(255,255,255,0.04)",
    border: "0px solid rgba(255,255,255,0.08)",
  },
  emptyTitle: { color: "#FAFAFA" },
  emptySub: { color: "#A6A6A6" },
  moduleCard: {
    background: "rgba(255,255,255,0.04)",
    border: "0px solid rgba(255,255,255,0.08)",
  },
  moduleCardHovered: {
    background: "rgba(255,255,255,0.08)",
  },
  moduleTitle: { color: "#FAFAFA" },
  moduleSub: { color: "#A6A6A6" },
};

function style(key: keyof typeof styles, isDark: boolean): React.CSSProperties {
  const override = darkStyles[key];
  return isDark && override ? { ...styles[key], ...override } : styles[key];
}

export default AgentView;
