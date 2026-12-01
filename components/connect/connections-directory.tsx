"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Bookmark,
  Bot,
  Check,
  CheckCircle2,
  Lock,
  MessageSquare,
  Search,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import type { PeerProfileCard } from "@/lib/community/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ConnectionsDirectoryProps {
  initialPeers: PeerProfileCard[];
  viewerIsMinor: boolean;
}

const ROLE_FILTERS = [
  { key: "all", label: "All Roles" },
  { key: "school_student", label: "Class 9–12" },
  { key: "college_student", label: "UG / PG College" },
  { key: "professional", label: "Working Pro" },
] as const;

export function ConnectionsDirectory({
  initialPeers,
  viewerIsMinor,
}: ConnectionsDirectoryProps) {
  const [peers, setPeers] = useState(initialPeers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [verifiedOnly, setVerifiedOnly] = useState(true);
  const [selectedId, setSelectedId] = useState<string>(
    initialPeers[0]?.id ?? ""
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const visiblePeers = peers.filter((p) => {
    if (p.connectionStatus === "skipped") return false;
    if (verifiedOnly && !p.verified) return false;
    if (roleFilter !== "all" && p.userType !== roleFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.displayName.toLowerCase().includes(q) ||
      p.institution.toLowerCase().includes(q) ||
      p.stream.toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  const activePeer =
    visiblePeers.find((p) => p.id === selectedId) ?? visiblePeers[0] ?? null;

  const handleAction = (
    peerId: string,
    action: "connect" | "save" | "skip"
  ) => {
    setError(null);
    startTransition(async () => {
      const res = await fetch("/api/connections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ peerId, action }),
      });
      const json = (await res.json()) as {
        error?: string;
        peer?: PeerProfileCard;
      };
      if (!res.ok || !json.peer) {
        setError(json.error ?? "Could not update connection.");
        return;
      }
      setPeers((prev) =>
        prev.map((item) => (item.id === peerId ? json.peer! : item))
      );
    });
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 md:px-6">
      {/* Top Filter Hub */}
      <section className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-sm md:p-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-blue-200 bg-blue-50 text-blue-600">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <h1 className="text-sm font-bold uppercase tracking-wider text-blue-600">
              Verified Study &amp; Career Connections
            </h1>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <Lock className="h-3.5 w-3.5 text-emerald-600" />
            {viewerIsMinor
              ? "Under-18 protection: minor-safe peer circle only"
              : "Adults only · Minors hidden for safety · No private DMs"}
          </span>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search peers or mentors by college, stream, city, or skill (IIT, AIIMS, BITS, PCM)..."
            className="h-11 border-[#CBD5E1] bg-white pl-10 text-sm text-[#0F172A]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-slate-50 p-1">
            {ROLE_FILTERS.map((rf) => {
              const active = roleFilter === rf.key;
              return (
                <button
                  key={rf.key}
                  type="button"
                  onClick={() => setRoleFilter(rf.key)}
                  className={`rounded-md px-3 py-1 text-xs transition ${
                    active
                      ? "border border-slate-200 bg-white font-semibold text-slate-900 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {rf.label}
                </button>
              );
            })}
          </div>

          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>Verified Only</span>
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="h-4 w-4 accent-blue-600"
            />
          </label>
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

      {/* Split Workspace: Directory (7 Cols) + Active Inspector (5 Cols) */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <section className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F172A]">
              Peer Directory ({visiblePeers.length})
            </h2>
            <span className="text-xs text-slate-500">
              Connect via moderated community channels
            </span>
          </div>

          {visiblePeers.length === 0 ? (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-center text-xs text-slate-500">
              No matching peers found for your current filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {visiblePeers.map((peer) => {
                const selected = activePeer?.id === peer.id;
                const isConnected = peer.connectionStatus === "connected";
                const isSaved = peer.connectionStatus === "saved";

                return (
                  <div
                    key={peer.id}
                    onClick={() => setSelectedId(peer.id)}
                    className={`cursor-pointer rounded-xl bg-white p-4 transition ${
                      selected
                        ? "border-2 border-blue-500 shadow-md"
                        : "border border-[#E2E8F0] shadow-sm hover:border-blue-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-xs font-bold text-slate-700">
                          {peer.displayName
                            .split(" ")
                            .map((w) => w[0])
                            .join("")
                            .slice(0, 2)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="truncate text-sm font-bold text-[#0F172A]">
                              {peer.displayName}
                            </span>
                            {peer.verified && (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            )}
                          </div>
                          <p className="truncate text-xs text-slate-500">
                            {peer.countryFlag} @{peer.username}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 rounded border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
                        Trust {peer.trustLevel}
                      </span>
                    </div>

                    <p className="mt-2 line-clamp-2 text-xs text-slate-600">
                      {peer.headline}
                    </p>

                    <div className="mt-2.5 flex items-center justify-between rounded border border-[#E2E8F0] bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700">
                      <span>{peer.accuracyScore}% Bot Verified</span>
                      <span>{peer.verifiedCount} verified msgs</span>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAction(peer.id, "connect");
                        }}
                        className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition ${
                          isConnected
                            ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "bg-blue-600 text-white hover:bg-blue-700"
                        }`}
                      >
                        {isConnected ? "Connected" : "Connect"}
                      </button>

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAction(peer.id, "save");
                        }}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                          isSaved
                            ? "border-amber-200 bg-amber-50 text-amber-800"
                            : "border-[#CBD5E1] bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                        title="Save for later"
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right 5 Cols: Active Profile Inspector */}
        <section className="lg:sticky lg:top-20 lg:col-span-5">
          {activePeer ? (
            <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-md md:p-6">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Active Profile Inspector
                  </span>
                </div>
                <span className="text-xs text-slate-500">
                  {activePeer.city} {activePeer.countryFlag}
                </span>
              </div>

              <div className="flex flex-col items-center pt-1 text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-blue-500 bg-blue-50 text-xl font-bold text-blue-700">
                  {activePeer.displayName
                    .split(" ")
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)}
                </div>
                <div className="mt-3 flex items-center gap-1.5">
                  <h3 className="text-lg font-bold text-[#0F172A]">
                    {activePeer.displayName}
                  </h3>
                  {activePeer.verified && (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  )}
                </div>
                <p className="font-mono text-xs font-semibold text-blue-600">
                  @{activePeer.username}
                </p>
                <p className="mt-1.5 max-w-sm text-xs text-slate-600">
                  {activePeer.headline}
                </p>
              </div>

              <div className="space-y-2 rounded-lg border border-[#E2E8F0] bg-slate-50 p-3">
                <div className="flex items-center justify-between rounded border border-[#E2E8F0] bg-white p-2 text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-slate-800">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    Institution / Domain Verification
                  </span>
                  <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                    {activePeer.institution}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded border border-[#E2E8F0] bg-white p-2 text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-slate-800">
                    <Bot className="h-4 w-4 text-blue-600" />
                    AI Bot Fact-Check Score
                  </span>
                  <span className="rounded border border-blue-200 bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
                    {activePeer.accuracyScore}% ({activePeer.verifiedCount} msgs)
                  </span>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Study &amp; Career Intro
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">
                  {activePeer.bio}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {activePeer.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="space-y-2 pt-2">
                <Button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleAction(activePeer.id, "connect")}
                  className="h-10 w-full rounded-lg bg-[#2563EB] text-xs font-semibold text-white hover:bg-blue-700"
                >
                  {activePeer.connectionStatus === "connected" ? (
                    <>
                      <Check className="mr-1.5 h-4 w-4" />
                      Connected in Study Network
                    </>
                  ) : (
                    <>
                      <UserPlus className="mr-1.5 h-4 w-4" />
                      Connect with {activePeer.displayName.split(" ")[0]}
                    </>
                  )}
                </Button>

                <Link
                  href={`/chat?community=${activePeer.sharedCommunitySlug}`}
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
                >
                  <MessageSquare className="h-4 w-4 text-blue-600" />
                  Discuss in #{activePeer.sharedCommunitySlug} Channel (No DMs)
                </Link>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-center text-xs text-slate-500">
              Select a peer card to inspect their verified academic profile.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
