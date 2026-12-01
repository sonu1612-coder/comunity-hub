"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  CheckCircle2,
  Lock,
  MessageSquare,
  PlusCircle,
  Search,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";
import type {
  AuditEntry,
  CommunityItem,
  PeerProfileCard,
} from "@/lib/community/types";
import type { BotConfigInput } from "@/lib/validators/community";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface CommunitiesHubProps {
  initialCommunities: CommunityItem[];
  botConfig: BotConfigInput;
  auditLog: AuditEntry[];
  suggestedPeers: PeerProfileCard[];
  viewerIsMinor: boolean;
  displayName?: string | null;
}

const FILTER_CHIPS = [
  { key: "all", label: "All Communities" },
  { key: "jee-pcm", label: "JEE · PCM" },
  { key: "neet-pcb", label: "NEET · PCB" },
  { key: "it", label: "Engineers & IT" },
  { key: "mechanical", label: "Mechanical" },
  { key: "career", label: "Foundations & Career" },
];

export function CommunitiesHub({
  initialCommunities,
  botConfig,
  auditLog,
  suggestedPeers,
  viewerIsMinor,
  displayName,
}: CommunitiesHubProps) {
  const [communities, setCommunities] = useState(initialCommunities);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newCat, setNewCat] = useState("jee-pcm");
  const [newAudience, setNewAudience] = useState<"all" | "school" | "college" | "professional">("all");
  const [isPending, startTransition] = useTransition();

  const verifiedChecks = auditLog.filter((a) => a.status === "verified").length;

  const filtered = communities.filter((c) => {
    const matchesCat =
      categoryFilter === "all" || c.category === categoryFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.tags.some((t) => t.toLowerCase().includes(q));
    return matchesCat && matchesQuery;
  });

  const handleToggleJoin = (slug: string) => {
    setError(null);
    startTransition(async () => {
      const res = await fetch("/api/communities", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug }),
      });
      const json = (await res.json()) as {
        error?: string;
        community?: CommunityItem;
      };
      if (!res.ok || !json.community) {
        setError(json.error ?? "Could not update membership.");
        return;
      }
      setCommunities((prev) =>
        prev.map((item) => (item.slug === slug ? json.community! : item))
      );
    });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const derivedSlug =
      newSlug.trim() ||
      newName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    startTransition(async () => {
      const res = await fetch("/api/communities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          slug: derivedSlug,
          description: newDesc,
          category: newCat,
          audience: newAudience,
        }),
      });
      const json = (await res.json()) as {
        error?: string;
        community?: CommunityItem;
      };
      if (!res.ok || !json.community) {
        setError(json.error ?? "Could not create community.");
        return;
      }
      setCommunities((prev) => [json.community!, ...prev]);
      setNewName("");
      setNewSlug("");
      setNewDesc("");
      setShowCreate(false);
    });
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 md:px-6">
      {/* Top Search & Cohort Filter Bar */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm md:p-5">
        <div className="flex flex-col items-stretch justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 shrink-0">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-[#0F172A]">
                  {communities.reduce((sum, c) => sum + c.memberCount, 0).toLocaleString()}
                </span>
                <BadgeCheck className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {displayName ? `Welcome, ${displayName}` : "Verified Learning & Career Cohorts"}
              </p>
            </div>
          </div>

          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search communities, exams (JEE, NEET, IOQM), or topics..."
              className="h-11 border-[#E2E8F0] bg-[#F8FAFC] pl-10 text-sm text-[#0F172A] placeholder:text-slate-400 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/chat?community=global"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
            >
              <MessageSquare className="h-4 w-4" />
              Global Chat
            </Link>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowCreate((v) => !v)}
              className="min-h-[40px] border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <PlusCircle className="mr-1.5 h-4 w-4 text-blue-600" />
              New Group
            </Button>
          </div>
        </div>

        {/* Horizontal Filter Chips */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto border-t border-[#E2E8F0] pt-3">
          {FILTER_CHIPS.map((chip) => {
            const active = categoryFilter === chip.key;
            return (
              <button
                key={chip.key}
                type="button"
                onClick={() => setCategoryFilter(chip.key)}
                className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "bg-blue-600 text-white shadow-xs"
                    : "border border-[#E2E8F0] bg-[#F8FAFC] text-slate-700 hover:bg-slate-100"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900"
        >
          {error}
        </div>
      )}

      {/* Optional Create Community Drawer */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-xl border border-blue-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0F172A]">
              Found a New Verified Community
            </h2>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              required
              placeholder="Community Name (e.g. Gate CSE 2026)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="border-[#E2E8F0] bg-[#F8FAFC]"
            />
            <Input
              placeholder="URL Slug (optional, e.g. gate-cse-2026)"
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value)}
              className="border-[#E2E8F0] bg-[#F8FAFC] font-mono text-xs"
            />
          </div>
          <Input
            required
            placeholder="Description (min 10 chars) — what learners discuss here"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            className="border-[#E2E8F0] bg-[#F8FAFC]"
          />
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              className="h-9 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-medium text-slate-800"
            >
              <option value="jee-pcm">JEE-PCM</option>
              <option value="neet-pcb">NEET-PCB</option>
              <option value="engineering">Engineering</option>
              <option value="it">IT &amp; Software</option>
              <option value="mechanical">Mechanical</option>
              <option value="medical">Medical</option>
              <option value="career">Career</option>
            </select>
            <select
              value={newAudience}
              onChange={(e) =>
                setNewAudience(
                  e.target.value as "all" | "school" | "college" | "professional"
                )
              }
              className="h-9 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-medium text-slate-800"
            >
              <option value="all">Audience: All</option>
              <option value="school">Audience: School</option>
              <option value="college">Audience: College</option>
              <option value="professional">Audience: Professional (18+)</option>
            </select>
            <Button
              type="submit"
              disabled={isPending}
              className="ml-auto bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Create Community
            </Button>
          </div>
        </form>
      )}

      {/* Pinned Flagship Global Lounge Hero */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm md:p-6">
        <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-3xl space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                Global Channel
              </span>
              <span className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                AI Bot Message Verification Active
              </span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[#0F172A] md:text-2xl">
              Global Sangam Confluence: Verified Community Chat
            </h1>
            <p className="text-sm leading-relaxed text-slate-600">
              Every message is checked by your personalized AI Bot before delivery. Verified
              facts and academic claims earn a green tick; unverified claims or casual chat
              appear without a tick. Zero private DMs for student safety.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2 lg:w-auto shrink-0">
            <Link
              href="/chat?community=global"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 lg:w-48"
            >
              <span>Enter Global Chat</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/connect"
              className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 lg:w-48"
            >
              <Users className="h-3.5 w-3.5 text-blue-600" />
              <span>Find Study Peers</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Main 12-Col Grid */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left 8 Cols: Communities Stream */}
        <section className="space-y-4 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#0F172A]">
              Verified Communities ({filtered.length})
            </h2>
            <span className="text-xs text-slate-500">
              {viewerIsMinor
                ? "Minor-safe mode: 18+ professional groups restricted"
                : "Adult mode active"}
            </span>
          </div>

          {filtered.map((comm) => {
            const minorLocked = viewerIsMinor && comm.audience === "professional";
            return (
              <article
                key={comm.id}
                className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm transition hover:border-blue-300 md:p-5"
              >
                <div className="flex flex-col items-start justify-between gap-4 sm:flex-row">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/chat?community=${comm.slug}`}
                        className="text-sm font-semibold text-[#0F172A] hover:text-blue-600"
                      >
                        {comm.name}
                      </Link>
                      <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                        {comm.audience}
                      </span>
                      {minorLocked && (
                        <span className="inline-flex items-center gap-1 rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                          <Lock className="h-3 w-3" />
                          18+ Only
                        </span>
                      )}
                    </div>

                    <p className="text-xs leading-relaxed text-slate-600">
                      {comm.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {comm.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium text-slate-600"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex w-full shrink-0 items-center justify-between gap-2 sm:w-auto sm:flex-col sm:items-end">
                    <div className="text-left sm:text-right">
                      <p className="text-xs font-semibold text-[#0F172A]">
                        {comm.memberCount.toLocaleString()} peers
                      </p>
                      <p className="flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                        <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                        {comm.verifiedRate}% AI verified
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isPending || minorLocked}
                        onClick={() => handleToggleJoin(comm.slug)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          minorLocked
                            ? "cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400"
                            : comm.joined
                              ? "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "bg-blue-600 text-white hover:bg-blue-700"
                        }`}
                      >
                        {minorLocked ? "Restricted" : comm.joined ? "Joined" : "Join"}
                      </button>

                      {!minorLocked && (
                        <Link
                          href={`/chat?community=${comm.slug}`}
                          className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100"
                        >
                          Open Chat
                        </Link>
                      )}
                    </div>
                  </div>
                </div>

                {comm.leadMentor && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] pt-2.5 text-xs">
                    <span className="text-slate-600">
                      <strong className="text-[10px] uppercase tracking-wider text-slate-500">
                        Lead Mentor:{" "}
                      </strong>
                      {comm.leadMentor}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700">
                      <Sparkles className="h-3 w-3" />
                      Bot verification enabled
                    </span>
                  </div>
                )}
              </article>
            );
          })}
        </section>

        {/* Right 4 Cols: Personalized AI Bot & Suggested Connections */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="space-y-3.5 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-blue-600">
                  <Bot className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-xs font-bold text-[#0F172A]">
                    {botConfig.botName}
                  </h3>
                  <p className="flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Strictness: {botConfig.strictness}
                  </p>
                </div>
              </div>
              <span className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
                {botConfig.autoVerify ? "AUTO-ON" : "MANUAL"}
              </span>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>Green-Tick Verified Claims</span>
                <span className="font-bold text-[#0F172A]">{verifiedChecks}</span>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">
                Every outgoing message in Global or Community Chat is verified by{" "}
                <strong>{botConfig.botName}</strong>. Unverifiable claims post with no
                green tick.
              </p>
            </div>

            <Link
              href="/bot"
              className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              Configure My AI Bot
            </Link>
          </div>

          <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Verified Peers to Connect
              </h3>
              <Link
                href="/connect"
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                See all
              </Link>
            </div>

            <div className="space-y-2.5">
              {suggestedPeers.slice(0, 3).map((peer) => (
                <div
                  key={peer.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="truncate text-xs font-semibold text-[#0F172A]">
                        {peer.displayName}
                      </span>
                      {peer.verified && (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      )}
                    </div>
                    <p className="truncate text-[11px] text-slate-500">
                      {peer.institution} · {peer.accuracyScore}% verified
                    </p>
                  </div>
                  <Link
                    href="/connect"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-slate-600 hover:text-blue-600"
                    title="View in Connections"
                  >
                    <UserPlus className="h-4 w-4" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
