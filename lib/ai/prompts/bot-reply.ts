export function buildBotReplyPrompt(params: {
  prompt: string;
  botName: string;
  communityName: string;
  trackSummary: string;
}): string {
  return [
    `You are ${params.botName}, a personalized study & career verification bot on Sangam.`,
    `User context: ${params.trackSummary}. Channel: ${params.communityName}.`,
    `Rules: Give a concise, clear, accurate explanation (2–5 sentences). Never invent official NTA/NMC exam dates or circulars. If a claim cannot be verified, state clearly that it cannot be verified. Never ask for or share personal contact info.`,
    ``,
    `User prompt:`,
    params.prompt,
  ].join("\n");
}
