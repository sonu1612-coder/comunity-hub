"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, MessageSquare, Sparkles } from "lucide-react";

type SubjectFilter = "all" | "physics" | "chemistry" | "maths" | "biology" | "career";

interface SampleDoubt {
  id: string;
  title: string;
  subject: Exclude<SubjectFilter, "all">;
  exam: string;
  gradeLabel: string;
  aiAnswered: boolean;
  humanAnswers: number;
  updatedAt: string;
}

const SAMPLE_DOUBTS: SampleDoubt[] = [
  {
    id: "d1",
    title: "Why does moment of inertia change when the axis shifts off center of mass?",
    subject: "physics",
    exam: "JEE",
    gradeLabel: "Class 11",
    aiAnswered: true,
    humanAnswers: 2,
    updatedAt: "Phase 3 preview",
  },
  {
    id: "d2",
    title: "SN1 vs SN2 stereochemistry inversion in polar protic solvents",
    subject: "chemistry",
    exam: "JEE / NEET",
    gradeLabel: "Class 12",
    aiAnswered: true,
    humanAnswers: 1,
    updatedAt: "Phase 3 preview",
  },
  {
    id: "d3",
    title: "Exact difference between nephron loop ascending and descending permeability",
    subject: "biology",
    exam: "NEET",
    gradeLabel: "Class 11",
    aiAnswered: true,
    humanAnswers: 3,
    updatedAt: "Phase 3 preview",
  },
  {
    id: "d4",
    title: "Definite integral properties using King's rule when limits are symmetric",
    subject: "maths",
    exam: "JEE",
    gradeLabel: "Class 12",
    aiAnswered: true,
    humanAnswers: 1,
    updatedAt: "Phase 3 preview",
  },
  {
    id: "d5",
    title: "Mechanical engineering vs CSE core placements after tier-2 NIT — honest trade-offs",
    subject: "career",
    exam: "Career",
    gradeLabel: "Ask a Professional",
    aiAnswered: false,
    humanAnswers: 4,
    updatedAt: "Phase 5 preview",
  },
];

const FILTERS: Array<{ value: SubjectFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "physics", label: "Physics" },
  { value: "chemistry", label: "Chemistry" },
  { value: "maths", label: "Maths" },
  { value: "biology", label: "Biology" },
  { value: "career", label: "Career" },
];

export function DoubtWorkspace({ canSignup }: { canSignup: boolean }) {
  const [filter, setFilter] = useState<SubjectFilter>("all");

  const visible =
    filter === "all"
      ? SAMPLE_DOUBTS
      : SAMPLE_DOUBTS.filter((item) => item.subject === filter);

  return (
    <div className="rounded-xl border border-zinc-200 bg-white">
      <div className="flex flex-col gap-3 border-b border-zinc-200 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900">
            Doubt Queue &amp; Channels
          </h2>
          <p className="text-xs text-zinc-500">
            AI responds first; verified members (Trust ≥ 2) add human answers.
          </p>
        </div>

        {canSignup ? (
          <Link
            href="/signup"
            className="inline-flex min-h-[36px] items-center justify-center rounded-md bg-teal-700 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-teal-800"
          >
            Start Signup to Join
          </Link>
        ) : (
          <span className="inline-flex items-center rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-600">
            Q&amp;A posting opens in Phase 3
          </span>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-zinc-200 bg-zinc-50/70 px-4 py-2 sm:px-5">
        {FILTERS.map((tab) => {
          const active = filter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setFilter(tab.value)}
              className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                active
                  ? "bg-zinc-900 text-white"
                  : "text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Thread Rows */}
      <ul className="divide-y divide-zinc-200">
        {visible.map((doubt) => (
          <li key={doubt.id} className="px-4 py-3.5 transition hover:bg-zinc-50/80 sm:px-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
                  <span className="rounded bg-zinc-100 px-2 py-0.5 capitalize text-zinc-700">
                    {doubt.subject}
                  </span>
                  <span className="rounded border border-zinc-200 bg-white px-2 py-0.5 text-zinc-700">
                    {doubt.exam}
                  </span>
                  <span className="text-zinc-500">{doubt.gradeLabel}</span>
                </div>

                <p className="text-sm font-medium text-zinc-900">{doubt.title}</p>

                <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                  {doubt.aiAnswered && (
                    <span className="inline-flex items-center gap-1 text-teal-700">
                      <Sparkles className="h-3.5 w-3.5" />
                      AI answer drafted
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-zinc-600">
                    <CheckCircle2 className="h-3.5 w-3.5 text-zinc-400" />
                    {doubt.humanAnswers} verified{" "}
                    {doubt.humanAnswers === 1 ? "reply" : "replies"}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5 text-xs text-zinc-400 sm:pt-1">
                <MessageSquare className="h-3.5 w-3.5" />
                <span>{doubt.updatedAt}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
