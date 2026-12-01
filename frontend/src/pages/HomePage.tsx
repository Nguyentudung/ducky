import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  Clock,
  Code2,
  FolderOpen,
  History,
  ListTodo,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { api } from "../services/api";
import { Icon } from "../components/Icon";
import { PracticeActivity, weeklyActivity } from "../components/PracticeActivity";
import {
  Badge,
  Button,
  Card,
  Dialog,
  DifficultyBadge,
  EmptyState,
  ErrorBanner,
  LoadingState,
  StatusBadge,
} from "../components/ui";
import type { Route } from "../components/Layout";
import type { Locale, TranslationDict } from "../i18n/translations";
import type { DashboardResponse, Problem } from "../types/api";
import { useToast } from "../hooks/useToast";

interface HomePageProps {
  t: TranslationDict;
  locale: Locale;
  refreshKey: number;
  onNavigate: (r: Route) => void;
  onNewProblem: () => void;
  onOpenWorkspace: () => void;
}

export function HomePage({
  t,
  locale,
  refreshKey,
  onNavigate,
  onNewProblem,
  onOpenWorkspace,
}: HomePageProps) {
  const { pushToast } = useToast();
  const reduceMotion = useReducedMotion() ?? false;
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await api.dashboard());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, refreshKey]);

  const handleClearRecent = async () => {
    try {
      await api.clearRecent();
      setConfirmClearOpen(false);
      pushToast(t.toastRecentCleared, "success");
      await load();
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : "Failed to clear history",
        "error",
      );
    }
  };

  const activity = data?.stats.activity ?? [];
  const weekly = useMemo(() => weeklyActivity(activity), [activity]);

  if (loading && !data) return <LoadingState label={t.loading} />;
  if (error && !data) {
    return (
      <ErrorBanner
        message={error}
        onRetry={() => void load()}
        retryLabel={t.retry}
      />
    );
  }
  if (!data) return null;

  const { stats } = data;
  const metrics = [
    { label: t.totalProblems, value: stats.total, icon: Code2, accent: "var(--accent)" },
    { label: t.solved, value: stats.solved, icon: CheckCircle2, accent: "var(--success)" },
    { label: t.inProgress, value: stats.in_progress, icon: RotateCcw, accent: "var(--info)" },
    { label: t.review, value: stats.review, icon: ListTodo, accent: "var(--warning)" },
  ];

  const renderProblemRow = (problem: Problem) => (
    <button
      key={problem.id}
      type="button"
      onClick={() => onNavigate({ page: "problem", id: problem.id })}
      className="group flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[var(--bg-subtle)]/80 cursor-pointer"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-[13px] font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-text)] transition-colors">
            {problem.title}
          </span>
          {problem.platform ? <Badge className="shrink-0">{problem.platform}</Badge> : null}
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <StatusBadge status={problem.status} t={t} />
          <DifficultyBadge difficulty={problem.difficulty} t={t} />
          {problem.languages.length > 0 ? (
            <span className="ml-0.5 font-mono text-[11px] text-[var(--text-muted)]">
              {problem.languages.join(" · ")}
            </span>
          ) : null}
        </div>
      </div>
      <Icon
        icon={ChevronRight}
        size={15}
        className="shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5"
      />
    </button>
  );

  return (
    <div className="space-y-6 lg:space-y-7">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: data.workspace.valid ? "var(--success)" : "var(--warning)" }}
            />
            {t.workspace} · {data.workspace.valid ? t.workspaceHealthy : t.workspaceWarning}
          </div>
          <h1 className="text-[24px] font-semibold tracking-[-0.035em] text-[var(--text-primary)]">
            {t.navHome}
          </h1>
          <p className="mt-1 text-[13px] text-[var(--text-secondary)]">{t.homeSubtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={onOpenWorkspace}>
            <Icon icon={FolderOpen} size={14} />
            {t.openWorkspace}
          </Button>
          {stats.total > 0 ? (
            <Button variant="secondary" size="sm" onClick={() => onNavigate({ page: "problems" })}>
              <Icon icon={Code2} size={14} />
              {t.browseProblems}
            </Button>
          ) : null}
          <Button variant="primary" size="sm" onClick={onNewProblem}>
            <Icon icon={Plus} size={14} />
            {t.newProblem}
          </Button>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {metrics.map((metric, index) => (
          <motion.div
            key={metric.label}
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: reduceMotion ? 0 : 0.05 + index * 0.045, ease: "easeOut" }}
          >
            <MetricCard {...metric} />
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay: reduceMotion ? 0 : 0.22, ease: "easeOut" }}
      >
        <PracticeActivity
          activity={stats.activity}
          currentStreak={stats.current_streak}
          longestStreak={stats.longest_streak}
          activeDays={stats.active_days}
          locale={locale}
          t={t}
        />
      </motion.div>

      <section aria-labelledby="statistics-heading">
        <div className="mb-3 flex items-center gap-2">
          <Icon icon={BarChart3} size={16} className="text-[var(--text-muted)]" />
          <h2 id="statistics-heading" className="text-[14px] font-semibold text-[var(--text-primary)]">
            {t.statistics}
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.05fr_0.95fr]">
          <WeeklyChart activity={weekly} locale={locale} t={t} />
          <StatusOverview stats={stats} t={t} />
        </div>
      </section>

      {stats.total === 0 ? (
        <EmptyState
          icon={<Icon icon={Code2} size={20} />}
          title={t.homeEmptyTitle}
          description={t.homeEmptyDesc}
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button variant="primary" onClick={onNewProblem}>
                <Icon icon={Plus} size={15} />
                {t.createFirstProblem}
              </Button>
              <Button variant="secondary" onClick={onOpenWorkspace}>
                <Icon icon={FolderOpen} size={15} />
                {t.openWorkspace}
              </Button>
            </div>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <ActivityList
            title={t.recentlyOpened}
            icon={Clock}
            action={
              stats.recent.length > 0 ? (
                <Button size="sm" variant="ghost" onClick={() => setConfirmClearOpen(true)}>
                  <Icon icon={Trash2} size={13} />
                  {t.clearHistory}
                </Button>
              ) : null
            }
          >
            {stats.recent.length === 0 ? (
              <div className="px-4 py-11 text-center">
                <p className="text-[13px] font-medium text-[var(--text-secondary)]">{t.noRecentYet}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{t.noRecentDesc}</p>
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">{stats.recent.map(renderProblemRow)}</div>
            )}
          </ActivityList>

          <ActivityList
            title={t.recentlyModified}
            icon={History}
            action={
              <Button size="sm" variant="ghost" onClick={() => onNavigate({ page: "problems" })}>
                {t.browseProblems}
                <Icon icon={ArrowRight} size={13} />
              </Button>
            }
          >
            <div className="divide-y divide-[var(--border-subtle)]">{stats.modified.map(renderProblemRow)}</div>
          </ActivityList>
        </div>
      )}

      <Dialog
        open={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        title={t.clearHistoryConfirmTitle}
        maxWidth="max-w-md"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConfirmClearOpen(false)}>{t.cancel}</Button>
            <Button variant="danger" onClick={() => void handleClearRecent()}>{t.confirm}</Button>
          </div>
        }
      >
        <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">{t.clearHistoryConfirmBody}</p>
      </Dialog>
    </div>
  );
}

function MetricCard({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value: number;
  icon: typeof Code2;
  accent: string;
}) {
  return (
    <Card className="relative overflow-hidden px-4 py-4 sm:px-5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--text-muted)]">{label}</span>
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--bg-subtle)]" style={{ color: accent }}>
          <Icon icon={icon} size={15} />
        </span>
      </div>
      <div className="mt-2 text-[27px] font-semibold leading-none tracking-[-0.04em] tabular-nums text-[var(--text-primary)]">{value}</div>
      <span className="absolute inset-x-0 bottom-0 h-0.5 opacity-75" style={{ backgroundColor: accent }} />
    </Card>
  );
}

function WeeklyChart({
  activity,
  locale,
  t,
}: {
  activity: Array<{ date: Date; count: number }>;
  locale: Locale;
  t: TranslationDict;
}) {
  const max = Math.max(1, ...activity.map((entry) => entry.count));
  const total = activity.reduce((sum, entry) => sum + entry.count, 0);
  const dayFormat = new Intl.DateTimeFormat(locale, { weekday: "narrow" });

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
        <h3 className="text-[13px] font-semibold text-[var(--text-primary)]">{t.weeklyActivity}</h3>
        <span className="font-mono text-[11px] text-[var(--text-muted)]">{total} {t.activities}</span>
      </div>
      <div className="flex h-[156px] items-end gap-2 px-5 pt-6 sm:gap-3">
        {activity.map(({ date, count }) => {
          const height = count === 0 ? 4 : Math.max(14, Math.round((count / max) * 88));
          return (
            <div key={date.toISOString()} className="flex h-full min-w-0 flex-1 flex-col justify-end">
              <span className="mb-1.5 text-center text-[10px] font-medium tabular-nums text-[var(--text-muted)]">{count || ""}</span>
              <div className="flex h-[92px] items-end rounded-t-md bg-[var(--bg-subtle)]/70">
                <div
                  className="w-full rounded-t-md bg-[var(--accent)] transition-[height] duration-500"
                  style={{ height: `${height}px`, opacity: count === 0 ? 0.28 : 0.9 }}
                />
              </div>
              <span className="mt-2 text-center text-[10px] font-medium text-[var(--text-muted)]">{dayFormat.format(date)}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function StatusOverview({
  stats,
  t,
}: {
  stats: DashboardResponse["stats"];
  t: TranslationDict;
}) {
  const progress = Math.min(100, Math.max(0, stats.completion_percent));
  const statuses = [
    { label: t.solved, value: stats.solved, color: "var(--success)" },
    { label: t.inProgress, value: stats.in_progress, color: "var(--info)" },
    { label: t.review, value: stats.review, color: "var(--warning)" },
    { label: t.notStarted, value: stats.not_started, color: "var(--text-muted)" },
  ];

  return (
    <Card className="overflow-hidden">
      <div className="border-b border-[var(--border-subtle)] px-5 py-3.5">
        <h3 className="text-[13px] font-semibold text-[var(--text-primary)]">{t.statusOverview}</h3>
      </div>
      <div className="flex items-center gap-5 px-5 py-4">
        <div
          className="relative flex h-[92px] w-[92px] shrink-0 items-center justify-center rounded-full p-2"
          style={{ background: `conic-gradient(var(--success) 0 ${progress}%, var(--bg-muted) ${progress}% 100%)` }}
          aria-label={`${t.solvedRate}: ${progress}%`}
        >
          <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-[var(--bg-surface)]">
            <span className="text-[18px] font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">{progress}%</span>
            <span className="text-[9px] font-medium uppercase tracking-wide text-[var(--text-muted)]">{t.solved}</span>
          </div>
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          {statuses.map((status) => (
            <div key={status.label} className="flex items-center gap-2 text-xs">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: status.color }} />
              <span className="min-w-0 flex-1 truncate text-[var(--text-secondary)]">{status.label}</span>
              <span className="font-mono text-[11px] tabular-nums text-[var(--text-primary)]">{status.value}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

function ActivityList({
  title,
  icon,
  action,
  children,
}: {
  title: string;
  icon: typeof Clock;
  action: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="flex min-h-[52px] items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-4 py-2.5">
        <h2 className="flex items-center gap-2 text-[13px] font-semibold text-[var(--text-primary)]">
          <Icon icon={icon} size={15} className="text-[var(--text-muted)]" />
          {title}
        </h2>
        {action}
      </div>
      {children}
    </Card>
  );
}
