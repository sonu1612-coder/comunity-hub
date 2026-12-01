"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Lock,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { ChannelMessage, CommunityItem } from "@/lib/community/types";
import type { BotConfigInput } from "@/lib/validators/community";
import { Button } from "@/components/ui/button";

interface VerifiedChatWorkspaceProps {
  communities: CommunityItem[];
  initialMessages: ChannelMessage[];
  initialSlug: string;
  botConfig: BotConfigInput;
  viewerIsMinor: boolean;
}

export function VerifiedChatWorkspace({
  communities,
  initialMessages,
  initialSlug,
  botConfig,
  viewerIsMinor,
}: VerifiedChatWorkspaceProps) {
  const [activeSlug, setActiveSlug] = useState(initialSlug);
  const [messages, setMessages] = useState<ChannelMessage[]>(initialMessages);
  const [draft, setDraft] = useState("");
  const [statusError, setStatusError] = useState<string | null>(null);
  const [verifyingText, setVerifyingText] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const activeCommunity =
    communities.find((c) => c.slug === activeSlug) ?? communities[0];
  const channelMessages = messages.filter(
    (m) => m.communitySlug === activeCommunity?.slug
  );
  const minorLocked =
    viewerIsMinor && activeCommunity?.audience === "professional";

  const verifiedCount = channelMessages.filter((m) => m.aiVerified).length;
  const safetyScore =
    channelMessages.length > 0
      ? Math.round(
          ((channelMessages.filter((m) => m.moderationStatus === "approved").length) /
            channelMessages.length) *
            1000
        ) / 10
      : 100;

  const switchChannel = (slug: string) => {
    setActiveSlug(slug);
    setStatusError(null);
  };

  const sendMessage = (textOverride?: string) => {
    const content = (textOverride ?? draft).trim();
    if (!content || !activeCommunity || minorLocked) return;

    setStatusError(null);
    setVerifyingText(content);

    startTransition(async () => {
      try {
        const res = await fetch("/api/chat/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            communitySlug: activeCommunity.slug,
            body: content,
          }),
        });

        const json = (await res.json()) as {
          ok?: boolean;
          blocked?: boolean;
          error?: string;
          message?: ChannelMessage;
        };

        if (!res.ok || !json.message) {
          setStatusError(
            json.error ?? "Message could not be sent."
          );
          return;
        }

        setMessages((prev) => [...prev, json.message!]);
        if (!textOverride) {
          setDraft("");
        }
      } finally {
        setVerifyingText(null);
      }
    });
  };

  const askMyBot = () => {
    const prompt = draft.trim() || "Summarize key exam tips for this channel.";
    if (!activeCommunity) return;
    setStatusError(null);
    setVerifyingText(`Asking ${botConfig.botName}...`);

    startTransition(async () => {
      try {
        const res = await fetch("/api/bot/ask", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            communitySlug: activeCommunity.slug,
            prompt,
          }),
        });
        const json = (await res.json()) as {
          ok?: boolean;
          error?: string;
          message?: ChannelMessage;
        };
        if (!res.ok || !json.message) {
          setStatusError(json.error ?? "Bot did not respond.");
          return;
        }
        setMessages((prev) => [...prev, json.message!]);
        setDraft("");
      } finally {
        setVerifyingText(null);
      }
    });
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-5 md:px-6">
      {/* Channel Selector Strip */}
      <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-1">
        {communities.map((comm) => {
          const active = comm.slug === activeCommunity?.slug;
          const locked = viewerIsMinor && comm.audience === "professional";
          return (
            <button
              key={comm.slug}
              type="button"
              onClick={() => switchChannel(comm.slug)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                active
                  ? "bg-blue-600 text-white shadow-xs"
                  : "border border-[#E2E8F0] bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {locked && <Lock className="h-3 w-3" />}
              <span>#{comm.slug}</span>
            </button>
          );
        })}
      </div>

      {/* Main Stitch Chat Container */}
      <div className="flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
        {/* Chat Header */}
        <header className="flex flex-col justify-between gap-3 border-b border-[#E2E8F0] bg-white px-5 py-4 md:flex-row md:items-center md:px-6">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <h1 className="text-lg font-semibold tracking-tight text-[#0F172A] md:text-xl">
                {activeCommunity?.name}
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified Channel
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span>{activeCommunity?.memberCount.toLocaleString()} Members</span>
              <span className="inline-flex items-center gap-1 text-slate-600">
                <Bot className="h-3.5 w-3.5 text-blue-600" />
                Active Bot: <strong className="text-[#0F172A]">{botConfig.botName}</strong> (
                {botConfig.strictness})
              </span>
              <span>No private DMs · Moderated public channel</span>
            </div>
          </div>

          <Link
            href="/bot"
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 self-start rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 md:self-center"
          >
            <Bot className="h-3.5 w-3.5 text-blue-600" />
            Configure My Bot
          </Link>
        </header>

        {/* Body Grid: Message Feed (8 Cols) + Live Bot Inspector (4 Cols) */}
        <div className="grid grid-cols-1 divide-y divide-[#E2E8F0] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Left 8 Cols: Messages & Composer */}
          <section className="flex flex-col justify-between bg-[#F8FAFC] lg:col-span-8">
            <div className="flex max-h-[620px] flex-col gap-5 overflow-y-auto p-4 md:p-6">
              {minorLocked ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-xs text-amber-900">
                  <p className="flex items-center gap-1.5 font-semibold">
                    <Lock className="h-4 w-4" />
                    Restricted Channel (18+ Professionals Only)
                  </p>
                  <p className="mt-1">
                    Under-18 accounts cannot view or post in professional-only channels per
                    Sangam child-safety policy.
                  </p>
                </div>
              ) : (
                <>
                  {channelMessages.length === 0 && (
                    <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 text-center text-xs text-slate-500">
                      No messages in #{activeCommunity?.slug} yet. Send a verified study
                      message or ask {botConfig.botName} below!
                    </div>
                  )}

                  {channelMessages.map((msg) => (
                    <article
                      key={msg.id}
                      className="flex max-w-[94%] flex-col gap-1.5 self-start sm:max-w-[84%]"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-[#0F172A]">
                          {msg.authorName}
                        </span>
                        <span className="rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                          {msg.authorTrack}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>

                      <div
                        className={`rounded-xl rounded-tl-sm border p-4 shadow-sm ${
                          msg.isBot
                            ? "border-blue-200 bg-[#F0F5FF]"
                            : "border-[#E2E8F0] bg-white"
                        }`}
                      >
                        <p className="text-sm leading-relaxed text-[#0F172A]">
                          {msg.body}
                        </p>

                        {/* Verification State Row */}
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                          {msg.isBot ? (
                            <span className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-white px-2.5 py-1 text-xs font-medium text-blue-800">
                              <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                              AI Bot reply · may contain mistakes
                            </span>
                          ) : msg.aiVerified ? (
                            <div className="ml-auto inline-flex items-center gap-1.5 rounded-md border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1 text-xs text-[#065F46]">
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" />
                              <span className="font-medium">
                                Verified by {msg.botName} ({Math.round(msg.aiConfidence * 100)}%)
                              </span>
                            </div>
                          ) : (
                            <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                              <span className="font-medium text-slate-600">
                                No verification tick
                              </span>
                              <span className="text-[11px] text-slate-500">
                                {msg.aiReason}
                              </span>
                            </div>
                          )}
                        </div>

                        {msg.aiVerified && (
                          <p className="mt-1.5 text-right text-[11px] text-slate-500">
                            {msg.aiReason}
                          </p>
                        )}
                      </div>
                    </article>
                  ))}

                  {/* Pulsing Verification Indicator while sending */}
                  {verifyingText && (
                    <div className="flex max-w-[85%] flex-col gap-1.5 self-end">
                      <div className="rounded-xl border border-blue-200 bg-white p-3.5 shadow-sm">
                        <p className="text-sm text-slate-700">{verifyingText}</p>
                        <div className="mt-2.5 inline-flex items-center gap-2 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                          <span className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-600 opacity-75" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-600" />
                          </span>
                          <span>{botConfig.botName} is verifying claims...</span>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Composer */}
            {!minorLocked && (
              <div className="border-t border-[#E2E8F0] bg-white p-4">
                {statusError && (
                  <div
                    role="alert"
                    className="mb-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <span>{statusError}</span>
                  </div>
                )}

                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs text-slate-700">
                    <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
                    <span>
                      Personal Verifier: <strong>{botConfig.botName}</strong>
                    </span>
                  </div>

                  {/* Quick Test Chips */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft(
                          "Newton's second law states F = m * a for constant mass in an inertial frame."
                        )
                      }
                      className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800 hover:bg-emerald-100"
                    >
                      + Verified formula sample
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft(
                          "Unconfirmed rumor: someone told me exam dates might change tomorrow."
                        )
                      }
                      className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                    >
                      + Unverified (no tick) sample
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-[#CBD5E1] bg-white p-2.5 shadow-2xs focus-within:border-blue-600 focus-within:ring-1 focus-within:ring-blue-600">
                  <textarea
                    rows={2}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={`Message #${activeCommunity?.slug} (${botConfig.botName} grants a green tick only if verifiable)...`}
                    className="w-full resize-none bg-transparent px-2 py-1 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-1 pt-2">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={askMyBot}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <Bot className="h-3.5 w-3.5 text-blue-600" />
                      Ask {botConfig.botName}
                    </button>

                    <Button
                      type="button"
                      disabled={isPending || !draft.trim()}
                      onClick={() => sendMessage()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                    >
                      <span>Send &amp; Verify</span>
                      <Send className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Right 4 Cols: Live Bot Inspector */}
          <aside className="flex flex-col gap-5 bg-white p-5 md:p-6 lg:col-span-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-blue-600" />
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  Live Bot Inspector
                </h2>
              </div>
              <span className="rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-semibold text-[#065F46]">
                Active
              </span>
            </div>

            <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600">
                  Channel Safety Score
                </span>
                <span className="font-mono text-lg font-bold text-emerald-600">
                  {safetyScore}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{ width: `${Math.min(100, safetyScore)}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>{verifiedCount} green-tick claims</span>
                <span className="font-semibold text-slate-800">
                  Protocol: {botConfig.strictness}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Verification Tick Rules
              </p>

              <div className="flex items-start gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#0F172A]">
                    Green Tick Granted
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-slate-600">
                    Message contains an academic formula, theorem, or factual claim
                    verified by {botConfig.botName}.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-slate-200 bg-white text-slate-500">
                  —
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#0F172A]">
                    No Tick (Global &amp; Channels)
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-slate-600">
                    If the AI Bot cannot verify a claim (rumors, casual chat, missing
                    proof), the message appears with <strong>no green tick</strong>.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-rose-200 bg-rose-50 text-rose-600">
                  <AlertTriangle className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#0F172A]">
                    Blocked Before Delivery
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-slate-600">
                    Spam, leaked test links, and personal phone/WhatsApp/DM handles are
                    blocked automatically.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
