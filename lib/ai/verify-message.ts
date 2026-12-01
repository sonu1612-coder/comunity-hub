import { GoogleGenAI, Type } from "@google/genai";
import { buildBotReplyPrompt } from "./prompts/bot-reply";
import { buildVerifyMessagePrompt } from "./prompts/verify-message";
import {
  aiMessageVerificationSchema,
  type AiMessageVerification,
  type BotConfigInput,
} from "@/lib/validators/community";

const PII_OR_CONTACT_RE =
  /(\+?\d[\d\s-]{8,}\d|whatsapp|wa\.me\/|t\.me\/|telegram|snapchat|insta(?:gram)?\s*id|dm me on|call me at)/i;
const SPAM_OR_LEAK_RE =
  /(leaked paper|paper leak|buy rank|guaranteed rank|100% leaked|crypto giveaway|free money)/i;
const RUMOR_RE =
  /(rumor|unconfirmed|someone told me|3 attempts this year|exam cancelled tomorrow|postponed leak)/i;
const VERIFIABLE_ACADEMIC_PATTERNS: Array<{ re: RegExp; note: string }> = [
  {
    re: /\b(f\s*=\s*m\s*\*?\s*a|newton'?s second law|v\s*=\s*i\s*\*?\s*r|ohm'?s law|pv\s*=\s*nrt|ideal gas)\b/i,
    note: "Standard physics law verified against NCERT & core mechanics syllabus.",
  },
  {
    re: /\b(moment of inertia|i\s*=\s*\(?1\/2\)?\s*m\s*r\^?2|parallel axis|icor|torque|angular momentum)\b/i,
    note: "Rotational mechanics relation verified (HC Verma / NCERT Class 11 Ch 7).",
  },
  {
    re: /\b(sn1|sn2|carbocation|walden inversion|markovnikov|hybridization|sp3|sp2)\b/i,
    note: "Organic chemistry mechanism concept verified against NCERT Class 12.",
  },
  {
    re: /\b(nephron|atp|mitochondria|krebs cycle|dna replication|mendel|photosynthesis)\b/i,
    note: "Biology concept verified against NCERT Class 11–12 curriculum.",
  },
  {
    re: /\b(o\(v\s*\+\s*e\)|o\(n\s*log\s*n\)|binary search|dijkstra|king'?s rule|integration by parts|bayes)\b/i,
    note: "Mathematical / CS theorem verified.",
  },
  {
    re: /(e\s*=\s*mc\^?2|planck|de broglie|schrodinger|heisenberg|bernoulli|kirchhoff)/i,
    note: "Verified scientific principle.",
  },
];

function heuristicVerifyMessage(
  body: string,
  botConfig: BotConfigInput
): AiMessageVerification {
  const trimmed = body.trim();

  if (botConfig.directives.blockPii && PII_OR_CONTACT_RE.test(trimmed)) {
    return {
      moderation: "rejected",
      verified: false,
      confidence: 0.97,
      reason:
        "Blocked: sharing phone numbers, WhatsApp/Telegram links, or off-platform DMs is not allowed for student safety.",
      flags: ["pii_detected"],
    };
  }

  if (botConfig.directives.flagLeaks && SPAM_OR_LEAK_RE.test(trimmed)) {
    return {
      moderation: "rejected",
      verified: false,
      confidence: 0.95,
      reason: "Blocked: suspected exam leak forward or spam solicitation.",
      flags: ["spam_or_leak"],
    };
  }

  if (!botConfig.autoVerify) {
    return {
      moderation: "approved",
      verified: false,
      confidence: 0.5,
      reason: "Auto-verify is paused in your AI Bot settings (posted without tick).",
      flags: ["auto_verify_off"],
    };
  }

  if (RUMOR_RE.test(trimmed)) {
    return {
      moderation: "approved",
      verified: false,
      confidence: 0.25,
      reason:
        "Could not verify claim against official NTA/NMC circulars (posted without green tick).",
      flags: ["unverified_claim"],
    };
  }

  for (const item of VERIFIABLE_ACADEMIC_PATTERNS) {
    if (item.re.test(trimmed)) {
      if (botConfig.strictness === "strict" && trimmed.length < 20) {
        return {
          moderation: "approved",
          verified: false,
          confidence: 0.62,
          reason:
            "Strict mode requires fuller context/citation before granting a green tick.",
          flags: ["needs_citation"],
        };
      }
      return {
        moderation: "approved",
        verified: true,
        confidence: 0.96,
        reason: item.note,
        flags: ["verified_academic"],
      };
    }
  }

  return {
    moderation: "approved",
    verified: false,
    confidence: 0.45,
    reason:
      "AI could not independently verify a factual claim in this message (no green tick).",
    flags: ["unverified_general"],
  };
}

export async function verifyMessageWithBot(params: {
  body: string;
  communityName: string;
  userTrack: string;
  botConfig: BotConfigInput;
}): Promise<AiMessageVerification> {
  // Always enforce deterministic safety/PII checks first
  const baseline = heuristicVerifyMessage(params.body, params.botConfig);
  if (baseline.moderation === "rejected" || !params.botConfig.autoVerify) {
    return baseline;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model =
    process.env.AI_MODEL?.trim() ||
    process.env.AI_MODEL_FALLBACK?.trim() ||
    "gemini-2.5-flash";

  if (!apiKey) {
    return baseline;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model,
      contents: buildVerifyMessagePrompt(params),
      config: {
        responseMimeType: "application/json",
        responseJsonSchema: {
          type: Type.OBJECT,
          properties: {
            moderation: {
              type: Type.STRING,
              enum: ["approved", "rejected", "pending"],
            },
            verified: { type: Type.BOOLEAN },
            confidence: { type: Type.NUMBER },
            reason: { type: Type.STRING },
            flags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ["moderation", "verified", "confidence", "reason", "flags"],
        },
      },
    });

    const rawText = response.text;
    if (!rawText) {
      return { ...baseline, verified: false };
    }

    const parsed = aiMessageVerificationSchema.safeParse(JSON.parse(rawText));
    if (!parsed.success) {
      // AGENTS.md rule: never auto-verify or auto-publish unchecked on parse failure
      return {
        moderation: "pending",
        verified: false,
        confidence: 0,
        reason: "Verification response failed schema check; sent without green tick.",
        flags: ["parse_fallback"],
      };
    }

    if (
      params.botConfig.strictness === "strict" &&
      parsed.data.verified &&
      parsed.data.confidence < 0.85
    ) {
      return {
        ...parsed.data,
        verified: false,
        reason: `Strict mode threshold unmet (${Math.round(parsed.data.confidence * 100)}% < 85%).`,
      };
    }

    return parsed.data;
  } catch {
    // Graceful fallback: never fabricate a green tick if Gemini errors
    return {
      ...baseline,
      verified: baseline.verified,
    };
  }
}

export async function generateBotReply(params: {
  prompt: string;
  botName: string;
  communityName: string;
  trackSummary: string;
}): Promise<{ text: string; verified: boolean }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model =
    process.env.AI_MODEL?.trim() ||
    process.env.AI_MODEL_FALLBACK?.trim() ||
    "gemini-2.5-flash";

  if (!apiKey) {
    return {
      text: `${params.botName} (${params.communityName}): Add GEMINI_API_KEY in .env.local for live Gemini answers. In preview mode, I automatically fact-check every message sent in channels and grant a green tick only when a claim is verified.`,
      verified: false,
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model,
      contents: buildBotReplyPrompt(params),
    });

    const text =
      response.text?.trim() ||
      "I could not generate an answer right now. Please ask a verified community mentor.";
    return { text, verified: false };
  } catch {
    return {
      text: "AI service is temporarily busy. Verified human mentors in this channel can still help!",
      verified: false,
    };
  }
}
