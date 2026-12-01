import { Flame, Trophy } from "lucide-react";
import { Icon } from "./Icon";
import { Card } from "./ui";
import type { TranslationDict } from "../i18n/translations";
import type { ActivityDay } from "../types/api";

interface PracticeActivityProps {
  activity: ActivityDay[];
  currentStreak: number;
  longestStreak: number;
  activeDays: number;
  locale: "en" | "vi";
  t: TranslationDict;
}

const DAY_MS = 86_400_000;
const WEEKS_TO_SHOW = 52;

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function startOfWeek(date: Date) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  start.setDate(start.getDate() - start.getDay());
  return start;
}

function levelFor(count: number, highestCount: number) {
  if (count <= 0) return 0;
  if (count >= highestCount) return 4;
  return Math.max(1, Math.ceil((count / highestCount) * 4));
}

export function PracticeActivity({
  activity,
  currentStreak,
  longestStreak,
  activeDays,
  locale,
  t,
}: PracticeActivityProps) {
  const activityByDay = new Map(activity.map((entry) => [entry.date, entry.count]));
  const highestCount = Math.max(4, ...activity.map((entry) => entry.count));
  const today = new Date();
  const start = startOfWeek(today);
  start.setDate(start.getDate() - (WEEKS_TO_SHOW - 1) * 7);

  const dates = Array.from({ length: WEEKS_TO_SHOW * 7 }, (_, index) => {
    const date = new Date(start.getTime() + index * DAY_MS);
    const key = dateKey(date);
    return { date, key, count: activityByDay.get(key) ?? 0 };
  });
  const weeks = Array.from({ length: WEEKS_TO_SHOW }, (_, index) => {
    const weekStart = dates[index * 7].date;
    const previous = index > 0 ? dates[(index - 1) * 7].date : null;
    const showMonth = !previous || previous.getMonth() !== weekStart.getMonth();
    return showMonth
      ? new Intl.DateTimeFormat(locale, { month: "short" }).format(weekStart)
      : "";
  });
  const dateFormat = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const weekdayLabels = Array.from({ length: 7 }, (_, index) => {
    if (index % 2 === 0) return "";
    return new Intl.DateTimeFormat(locale, { weekday: "narrow" }).format(
      new Date(2024, 0, 7 + index),
    );
  });

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-4 py-3.5 sm:px-5">
        <div>
          <h2 className="text-[14px] font-semibold tracking-tight text-[var(--text-primary)]">
            {t.practiceActivity}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            {t.practiceActivityDesc}
          </p>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]" aria-label="Activity intensity legend">
          <span>{t.activityLegendLess}</span>
          <div className="flex gap-1" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((level) => (
              <span key={level} className={`activity-cell activity-level-${level}`} />
            ))}
          </div>
          <span>{t.activityLegendMore}</span>
        </div>
      </div>

      <div className="px-4 py-4 sm:px-5">
        <div className="grid min-w-0 grid-cols-[22px_minmax(0,1fr)] gap-x-2">
          <div className="grid grid-rows-7 gap-[3px] pt-5 text-[9px] leading-[10px] text-[var(--text-muted)]" aria-hidden="true">
            {weekdayLabels.map((label, index) => <span key={index}>{label}</span>)}
          </div>
          <div className="min-w-0 overflow-x-auto pb-1">
            <div
              className="grid h-4 w-max gap-[3px] text-[10px] leading-4 text-[var(--text-muted)]"
              style={{ gridTemplateColumns: `repeat(${WEEKS_TO_SHOW}, 10px)` }}
              aria-hidden="true"
            >
              {weeks.map((month, index) => (
                <span key={`${month}-${index}`} className="truncate">{month}</span>
              ))}
            </div>
            <div
              className="grid w-max grid-flow-col grid-rows-7 gap-[3px]"
              style={{ gridTemplateColumns: `repeat(${WEEKS_TO_SHOW}, 10px)` }}
            >
              {dates.map(({ date, key, count }) => (
                <span
                  key={key}
                  className={`activity-cell activity-level-${levelFor(count, highestCount)}`}
                  title={`${dateFormat.format(date)}: ${count} ${t.activities}`}
                  aria-label={`${dateFormat.format(date)}: ${count} ${t.activities}`}
                />
              ))}
            </div>
          </div>
        </div>
        {activity.length === 0 ? (
          <p className="mt-4 text-xs text-[var(--text-muted)]">{t.activityEmpty}</p>
        ) : null}
      </div>

      <div className="grid grid-cols-3 divide-x divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/55">
        <ActivitySummary icon={Flame} label={t.currentStreak} value={currentStreak} accent="var(--warning)" />
        <ActivitySummary icon={Trophy} label={t.longestStreak} value={longestStreak} accent="var(--accent)" />
        <ActivitySummary label={t.activeDays} value={activeDays} accent="var(--success)" />
      </div>
    </Card>
  );
}

function ActivitySummary({
  icon,
  label,
  value,
  suffix = "",
  accent,
}: {
  icon?: typeof Flame;
  label: string;
  value: number;
  suffix?: string;
  accent: string;
}) {
  return (
    <div className="min-w-0 px-3.5 py-3 sm:px-5">
      <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
        {icon ? <Icon icon={icon} size={12} style={{ color: accent }} /> : null}
        <span className="truncate">{label}</span>
      </div>
      <div className="mt-1 text-xl font-semibold tracking-tight tabular-nums text-[var(--text-primary)]">
        {value}{suffix}
      </div>
    </div>
  );
}

export function weeklyActivity(activity: ActivityDay[]) {
  const activityByDay = new Map(activity.map((entry) => [entry.date, entry.count]));
  const today = new Date();
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (6 - index));
    return { date, count: activityByDay.get(dateKey(date)) ?? 0 };
  });
}

