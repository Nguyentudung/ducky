import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Code2,
  FolderOpen,
  Home,
  Languages,
  Menu,
  Monitor,
  Moon,
  Plus,
  Settings,
  Sun,
  X,
  type LucideIcon,
} from "lucide-react";
import { Icon } from "./Icon";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Separator,
  Tooltip,
  cn,
} from "./ui";
import type { TranslationDict } from "../i18n/translations";
import type { AppSettings, WorkspaceStatus } from "../types/api";

export type Route =
  | { page: "home" }
  | { page: "problems" }
  | { page: "problem"; id: number }
  | { page: "settings"; tab?: string };

interface LayoutProps {
  route: Route;
  onNavigate: (r: Route) => void;
  onNewProblem: () => void;
  onOpenWorkspace: () => void;
  workspace: WorkspaceStatus | null;
  settings: AppSettings;
  onQuickSettingChange: (
    patch: Partial<Pick<AppSettings, "theme" | "language">>,
  ) => void;
  t: TranslationDict;
  children: React.ReactNode;
}

export function Layout({
  route,
  onNavigate,
  onNewProblem,
  onOpenWorkspace,
  workspace,
  settings,
  onQuickSettingChange,
  t,
  children,
}: LayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const reduceMotion = useReducedMotion() ?? false;
  const routeKey = route.page === "problem"
    ? `problem-${route.id}`
    : route.page === "settings"
      ? `settings-${route.tab ?? "index"}`
      : route.page;
  const pageLabel = route.page === "home"
    ? t.navHome
    : route.page === "settings"
      ? t.navSettings
      : t.navProblems;
  const ThemeIcon = settings.theme === "dark"
    ? Moon
    : settings.theme === "light"
      ? Sun
      : Monitor;
  const languageLabel = settings.language === "system"
    ? t.langSystem
    : settings.language.toUpperCase();

  const navItems: Array<{
    key: "home" | "problems" | "settings";
    label: string;
    icon: LucideIcon;
    active: boolean;
    target: Route;
  }> = [
    {
      key: "home",
      label: t.navHome,
      icon: Home,
      active: route.page === "home",
      target: { page: "home" },
    },
    {
      key: "problems",
      label: t.navProblems,
      icon: Code2,
      active: route.page === "problems" || route.page === "problem",
      target: { page: "problems" },
    },
    {
      key: "settings",
      label: t.navSettings,
      icon: Settings,
      active: route.page === "settings",
      target: { page: "settings" },
    },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between px-3 py-4">
      <div>
        <div className="mb-2 flex justify-end px-2 lg:hidden">
          <button
            type="button"
            className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] lg:hidden cursor-pointer"
            onClick={() => setMobileOpen(false)}
            aria-label={t.close}
          >
            <Icon icon={X} size={17} />
          </button>
        </div>

        {/* Primary Action */}
        <div className="px-1 pb-4">
          <Button
            variant="primary"
            className="w-full justify-center"
            onClick={() => {
              setMobileOpen(false);
              onNewProblem();
            }}
          >
            <Icon icon={Plus} size={15} strokeWidth={2} />
            {t.newProblem}
          </Button>
        </div>

        {/* Navigation */}
        <nav className="space-y-1 px-1" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                onNavigate(item.target);
                setMobileOpen(false);
              }}
              className={cn(
                "relative flex w-full items-center gap-2.5 overflow-hidden rounded-lg px-3.5 py-2 text-[13px] font-medium transition-colors cursor-pointer",
                item.active
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]",
              )}
            >
              {item.active ? (
                <motion.span
                  layoutId="active-navigation-item"
                  className="absolute inset-0 rounded-lg bg-[var(--sidebar-accent)]"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                />
              ) : null}
              <Icon
                icon={item.icon}
                size={16}
                strokeWidth={item.active ? 2 : 1.75}
                className="relative"
              />
              <span className="relative">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Compact Workspace Footer */}
      <div className="border-t border-[var(--border-subtle)] px-2 pt-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onNavigate({ page: "settings", tab: "workspace" });
              setMobileOpen(false);
            }}
            className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer group"
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{
                backgroundColor: workspace?.valid
                  ? "var(--success)"
                  : "var(--warning)",
              }}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]">
                  {t.workspace}
                </span>
                <span
                  className="text-[10px] font-medium"
                  style={{
                    color: workspace?.valid
                      ? "var(--success)"
                      : "var(--warning)",
                  }}
                >
                  {workspace?.valid ? t.workspaceHealthy : t.workspaceWarning}
                </span>
              </div>
              <p
                className="truncate font-mono text-[11px] text-[var(--text-muted)]"
                title={workspace?.path || ""}
              >
                {workspace?.path || "—"}
              </p>
            </div>
          </button>

          <Tooltip content={t.openWorkspace}>
            <button
              type="button"
              onClick={onOpenWorkspace}
              aria-label={t.openWorkspace}
              className="shrink-0 rounded-full p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <Icon icon={FolderOpen} size={15} />
            </button>
          </Tooltip>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-svh bg-[var(--pb-blue)] pt-10 text-[var(--foreground)]">
      <header className="absolute inset-x-0 top-0 z-20 flex h-10 items-center justify-between gap-4 px-4 text-white sm:px-5">
        <nav className="flex min-w-0 items-center gap-1" aria-label="Quick navigation">
          <button
            type="button"
            onClick={() => onNavigate({ page: "home" })}
            aria-label={t.appName}
            className="mr-1 flex h-7 w-7 items-center justify-center rounded-md hover:bg-white/10 cursor-pointer"
          >
            <img src="/logo.png" alt="" className="h-6 w-6 rounded-md object-contain" />
          </button>
          <Separator orientation="vertical" className="hidden bg-white/25 sm:block" />
          {navItems.map((item) => (
            <button
              key={`quick-${item.key}`}
              type="button"
              onClick={() => onNavigate(item.target)}
              className={cn(
                "inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-[12px] font-medium transition-colors cursor-pointer sm:px-2.5",
                item.active
                  ? "bg-white/16 text-white"
                  : "text-white/75 hover:bg-white/10 hover:text-white",
              )}
            >
              <Icon icon={item.icon} size={14} />
              <span className="hidden sm:inline">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 text-[12px]">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={t.themeLabel}
                className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white cursor-pointer sm:px-2.5"
              >
                <Icon icon={ThemeIcon} size={14} />
                <span className="hidden lg:inline">{t.themeLabel}</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => onQuickSettingChange({ theme: "system" })}>
                <Icon icon={Monitor} size={15} />
                {t.themeSystem}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onQuickSettingChange({ theme: "light" })}>
                <Icon icon={Sun} size={15} />
                {t.themeLight}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onQuickSettingChange({ theme: "dark" })}>
                <Icon icon={Moon} size={15} />
                {t.themeDark}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={t.appLanguageLabel}
                className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white cursor-pointer sm:px-2.5"
              >
                <Icon icon={Languages} size={14} />
                <span className="hidden sm:inline">{languageLabel}</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => onQuickSettingChange({ language: "system" })}>
                <Icon icon={Monitor} size={15} />
                {t.langSystem}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onQuickSettingChange({ language: "vi" })}>
                <span className="w-[15px] text-center text-[11px] font-semibold">VI</span>
                {t.langVi}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onQuickSettingChange({ language: "en" })}>
                <span className="w-[15px] text-center text-[11px] font-semibold">EN</span>
                {t.langEn}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <span className="hidden items-center gap-1.5 text-white/75 md:inline-flex">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: workspace?.valid ? "#bfe8d7" : "#ffe0a4" }}
              aria-hidden="true"
            />
            {workspace?.valid ? t.workspaceHealthy : t.workspaceWarning}
          </span>
          <button
            type="button"
            onClick={onOpenWorkspace}
            className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white cursor-pointer sm:px-2.5"
          >
            <Icon icon={FolderOpen} size={14} />
            <span className="hidden md:inline">{t.openWorkspace}</span>
          </button>
          <button
            type="button"
            onClick={onNewProblem}
            className="inline-flex h-7 items-center gap-1.5 rounded-full bg-white/16 px-2.5 font-medium text-white transition-colors hover:bg-white/22 cursor-pointer sm:px-3"
          >
            <Icon icon={Plus} size={14} />
            <span className="hidden sm:inline">{t.newProblem}</span>
          </button>
        </div>
      </header>
      <div className="flex min-h-[calc(100svh-2.5rem)] overflow-hidden rounded-t-[22px] bg-[var(--background)]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[260px] shrink-0 border-r border-[var(--border)] bg-[var(--sidebar)] lg:block">
        <div className="sticky top-0 h-[calc(100svh-2.5rem)]">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            className="fixed inset-0 z-40 flex bg-black/35 backdrop-blur-[2px] lg:hidden"
            onClick={() => setMobileOpen(false)}
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <motion.aside
              className="h-full w-64 border-r border-[var(--border)] bg-[var(--sidebar)]"
              onClick={(e) => e.stopPropagation()}
              initial={reduceMotion ? false : { x: -20 }}
              animate={{ x: 0 }}
              exit={{ x: -20 }}
              transition={{ type: "spring", stiffness: 400, damping: 34 }}
            >
              {sidebarContent}
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col bg-[var(--background)]">
        <header className="hidden h-12 shrink-0 items-center justify-between border-b border-[var(--border)] bg-[var(--bg-surface)] px-6 lg:flex">
          <span className="text-[13px] font-medium text-[var(--text-primary)]">{pageLabel}</span>
        </header>

        <header className="sticky top-0 z-30 flex h-12 items-center justify-between border-b border-[var(--border)] bg-[var(--bg-surface)] px-4 lg:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <Icon icon={Menu} size={19} />
            </button>
            <span className="text-[14px] font-semibold tracking-tight text-[var(--text-primary)]">
              {t.appName}
            </span>
          </div>
          <Button size="sm" variant="primary" onClick={onNewProblem}>
            <Icon icon={Plus} size={14} />
            {t.newProblem}
          </Button>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-6 sm:px-7 sm:py-7 lg:px-8 lg:py-8">
          <AnimatePresence mode="wait" initial={!reduceMotion}>
            <motion.div
              key={routeKey}
              initial={reduceMotion ? false : { opacity: 0, y: 8, filter: "blur(2px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -5, filter: "blur(1px)" }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      </div>
    </div>
  );
}
