"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Ban,
  Bot,
  Check,
  CheckCircle2,
  HelpCircle,
  MessageSquare,
  Save,
  ShieldCheck,
} from "lucide-react";
import type { AuditEntry } from "@/lib/community/types";
import type { BotConfigInput } from "@/lib/validators/community";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AiBotPanelProps {
  initialConfig: BotConfigInput;
  initialAuditLog: AuditEntry[];
  ownerName: string;
  ownerTrack: string;
}

const STRICTNESS_LEVELS: Array<{
  value: BotConfigInput["strictness"];
  title: string;
  desc: string;
  meta: string;
}> = [
  {
    value: "relaxed",
    title: "Relaxed",
    desc: "Blocks severe spam, leaks, and phone/PII sharing while allowing fast general study chat.",
    meta: "1-tier safety",
  },
  {
    value: "balanced",
    title: "Balanced",
    desc: "Cross-checks textbook formulas, concepts, and claims. Grants green ticks when verifiable.",
    meta: "Recommended",
  },
  {
    value: "strict",
    title: "Strict",
    desc: "Requires high-confidence proof or full context (>= 85%) before granting a green tick.",
    meta: "Strict proof",
  },
];

export function AiBotPanel({
  initialConfig,
  initialAuditLog,
  ownerName,
  ownerTrack,
}: AiBotPanelProps) {
  const [config, setConfig] = useState<BotConfigInput>(initialConfig);
  const [auditLog] = useState<AuditEntry[]>(initialAuditLog);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const verifiedCount = auditLog.filter((a) => a.status === "verified").length;
  const unverifiedCount = auditLog.filter(
    (a) => a.status === "unverified"
  ).length;
  const blockedCount = auditLog.filter((a) => a.status === "blocked").length;

  const saveConfig = (nextConfig: BotConfigInput) => {
    setConfig(nextConfig);
    setSavedNotice(null);
    setError(null);

    startTransition(async () => {
      const res = await fetch("/api/bot/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextConfig),
      });
      const json = (await res.json()) as {
        error?: string;
        botConfig?: BotConfigInput;
      };
      if (!res.ok || !json.botConfig) {
        setError(json.error ?? "Could not save bot settings.");
        return;
      }
      setConfig(json.botConfig);
      setSavedNotice("Personalized AI Bot settings saved.");
    });
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Bot Header Card */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4 sm:items-center">
            <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600 sm:h-16 sm:w-16">
              <Bot className="h-8 w-8" />
              <span className="absolute -right-1 -top-1 flex h-3 w-3">
                <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
              </span>
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-[#0F172A] sm:text-xl">
                  {config.botName}
                </h1>
                <span className="rounded border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-700">
                  Personalized Verifier
                </span>
              </div>
              <p className="text-xs text-slate-600 sm:text-sm">
                Assigned to <strong className="text-slate-900">{ownerName}</strong>{" "}
                ({ownerTrack})
              </p>
              <div className="inline-flex items-center gap-1.5 rounded border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Grants Green Tick on verified claims · No tick when unverifiable
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 sm:justify-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-800">
                Auto-Verify Claims
              </p>
              <p className="text-[11px] text-slate-500">
                Check outgoing messages automatically
              </p>
            </div>
            <button
              type="button"
              aria-label="Toggle auto verification"
              onClick={() =>
                saveConfig({ ...config, autoVerify: !config.autoVerify })
              }
              className={`relative flex h-6 w-12 items-center rounded-full px-0.5 transition-colors ${
                config.autoVerify ? "bg-blue-600" : "bg-slate-300"
              }`}
            >
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-sm transition-transform ${
                  config.autoVerify ? "translate-x-6 text-blue-600" : "translate-x-0"
                }`}
              >
                {config.autoVerify && <Check className="h-3 w-3" />}
              </span>
            </button>
          </div>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
        >
          {error}
        </div>
      )}

      {savedNotice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          {savedNotice}
        </div>
      )}

      {/* Strictness Protocol Selector */}
      <section className="space-y-3">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
            Verification Strictness Protocol
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Choose how strictly {config.botName} verifies messages before granting a
            green tick in Global &amp; Community chats.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {STRICTNESS_LEVELS.map((lvl) => {
            const active = config.strictness === lvl.value;
            return (
              <button
                key={lvl.value}
                type="button"
                disabled={isPending}
                onClick={() =>
                  saveConfig({ ...config, strictness: lvl.value })
                }
                className={`relative flex flex-col justify-between rounded-lg p-4 text-left transition ${
                  active
                    ? "border-2 border-blue-600 bg-[#EFF6FF] shadow-sm"
                    : "border border-[#E2E8F0] bg-white shadow-sm hover:border-slate-300"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">
                      {lvl.title}
                    </span>
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                        active
                          ? "border-blue-600 bg-blue-600"
                          : "border-slate-300"
                      }`}
                    >
                      {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {lvl.desc}
                  </p>
                </div>
                <div className="mt-4 border-t border-slate-200/70 pt-2.5 text-[11px] font-medium text-slate-500">
                  {lvl.meta}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Stat Metric Tiles */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">
              Green-Tick Verified
            </span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#0F172A]">
            {verifiedCount}
          </p>
        </div>

        <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">
              Posted Without Tick
            </span>
            <HelpCircle className="h-5 w-5 text-slate-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#0F172A]">
            {unverifiedCount}
          </p>
        </div>

        <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-600">
              Spam / Leaks / PII Blocked
            </span>
            <Ban className="h-5 w-5 text-rose-600" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#0F172A]">
            {blockedCount}
          </p>
        </div>
      </section>

      {/* Audit Activity + Bot Rules */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="space-y-3 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
              Recent Verification Activity
            </h3>
            <Link
              href="/chat?community=global"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Test in Global Chat
            </Link>
          </div>

          <div className="divide-y divide-slate-100 overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-sm">
            {auditLog.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col justify-between gap-2 p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-900">
                      {entry.snippet}
                    </span>
                    <span className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
                      #{entry.communitySlug}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{entry.reason}</p>
                </div>

                <span
                  className={`shrink-0 rounded px-2.5 py-1 text-[11px] font-semibold ${
                    entry.status === "verified"
                      ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                      : entry.status === "blocked"
                        ? "border border-rose-200 bg-rose-50 text-rose-700"
                        : "border border-slate-200 bg-slate-100 text-slate-600"
                  }`}
                >
                  {entry.status === "verified"
                    ? "Green Tick"
                    : entry.status === "blocked"
                      ? "Blocked"
                      : "No Tick"}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3 lg:col-span-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
            Personalize Bot &amp; Rules
          </h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveConfig(config);
            }}
            className="space-y-4 rounded-lg border border-[#E2E8F0] bg-white p-4 shadow-sm"
          >
            <div className="space-y-1.5">
              <label
                htmlFor="bot-name-input"
                className="text-xs font-semibold text-slate-700"
              >
                Personalized Bot Name
              </label>
              <Input
                id="bot-name-input"
                value={config.botName}
                onChange={(e) =>
                  setConfig({ ...config, botName: e.target.value })
                }
                className="border-[#E2E8F0] bg-[#F8FAFC] text-sm"
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                Active Directives
              </p>

              {(
                [
                  {
                    key: "citeNcert",
                    title: "Auto-cite NCERT / Core Syllabus",
                    desc: "Cross-check physics, chemistry, maths, and bio concepts.",
                  },
                  {
                    key: "flagLeaks",
                    title: "Block Unreleased Exam Leaks & Spam",
                    desc: "Reject pirated paper forwards and spam promos.",
                  },
                  {
                    key: "blockPii",
                    title: "Block Personal Contact Sharing (PII)",
                    desc: "Protect minors by blocking phone numbers and WhatsApp/Telegram links.",
                  },
                  {
                    key: "formatLatex",
                    title: "Prefer LaTeX / Formula Clarity",
                    desc: "Prioritize structured equations in verification notes.",
                  },
                ] as const
              ).map((dir) => (
                <label
                  key={dir.key}
                  className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5"
                >
                  <input
                    type="checkbox"
                    checked={config.directives[dir.key]}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        directives: {
                          ...config.directives,
                          [dir.key]: e.target.checked,
                        },
                      })
                    }
                    className="mt-0.5 h-4 w-4 accent-blue-600"
                  />
                  <div>
                    <p className="text-xs font-semibold text-slate-800">
                      {dir.title}
                    </p>
                    <p className="text-[11px] text-slate-600">{dir.desc}</p>
                  </div>
                </label>
              ))}
            </div>

            <Button
              type="submit"
              disabled={isPending}
              className="h-10 w-full bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Save className="mr-1.5 h-4 w-4" />
              Save Bot Persona
            </Button>

            <p className="flex items-center justify-center gap-1 text-[11px] text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Bot replies always carry a disclaimer
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}
