import { NextResponse } from "next/server";
import {
  buildEmergencyResponse,
  buildMedicineLookupSystemInstruction,
  buildMedicineLookupUserText,
  buildOutOfScopeResponse,
  buildSystemInstruction,
  buildUserText,
  buildVisionSystemInstruction,
  buildVisionUserText,
  detectOffTopicRequest,
  isPromptInjectionAttempt,
  normalizeJsonPayload,
  parseAssistantReply,
} from "@/lib/health-assistant";
import { detectEmergencyText } from "@/lib/emergency-detection";
import { DEFAULT_LANG, isSupportedLang } from "@/lib/i18n/routing";
import { LlmError, estimateTokenCount, generateText } from "@/lib/llm";
import { notifyOperationalIssue } from "@/lib/operational-alerts";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  getAiAccessStatus,
  reconcileAiTokenUsage,
  recordAiAbuseEvent,
  recordOffTopicStrike,
  reserveAiTokenBudget,
} from "@/lib/security/ai-assistant-guard";
import { evaluateAiMessageSafety } from "@/lib/security/ai-content-safety";
import { attachAiDeviceCookie, resolveAiDeviceIdentity } from "@/lib/security/device-id";
import { verifyRecaptcha } from "@/lib/security/recaptcha";

type AssistantRequest = {
  mode?: unknown;
  medicineName?: unknown;
  symptoms?: unknown;
  history?: unknown;
  lang?: unknown;
  prescriptionContext?: unknown;
  prescription?: { mimeType?: unknown; data?: unknown };
  captchaToken?: unknown;
};

const MAX_TEXT_LENGTH = 4_000;
const MAX_HISTORY_ITEMS = 12;
const MAX_HISTORY_ITEM_LENGTH = 1_000;
// Base64 safely under Anthropic's 5 MB image cap and Vercel's 4.5 MB request body limit.
const MAX_IMAGE_DATA_LENGTH = 5_000_000;

type ParsedHistoryEntry = {
  role: "user" | "assistant";
  content: string;
  formatted: string;
};

function parseHistory(value: unknown): ParsedHistoryEntry[] {
  if (!Array.isArray(value)) return [];

  return value.slice(-MAX_HISTORY_ITEMS).flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const { role, content } = item as { role?: unknown; content?: unknown };
    if ((role !== "assistant" && role !== "user") || typeof content !== "string") {
      return [];
    }
    const cleaned = content
      .replace(/<\/?untrusted_conversation_history>/gi, "")
      .replace(/[\r\n]+/g, " ")
      .trim()
      .slice(0, MAX_HISTORY_ITEM_LENGTH);
    if (!cleaned) return [];
    const label = role === "assistant" ? "prior_assistant_turn" : "prior_user_turn";
    return [{ role, content: cleaned, formatted: `[${label}]: ${cleaned}` }];
  });
}

function evaluateCombinedSafety(parts: string[]): ReturnType<typeof evaluateAiMessageSafety> {
  const nonEmpty = parts.map((p) => p.trim()).filter(Boolean);
  if (nonEmpty.length === 0) return { action: "allow" };

  let strictest: ReturnType<typeof evaluateAiMessageSafety> = { action: "allow" };
  const candidates = [...nonEmpty, nonEmpty.join("\n")];
  for (const text of candidates) {
    const decision = evaluateAiMessageSafety(text);
    if (decision.action === "block_immediately") {
      return decision;
    }
    if (decision.action === "warn") {
      strictest = decision;
    } else if (strictest.action === "allow" && isPromptInjectionAttempt(text)) {
      strictest = { action: "warn", category: "prompt_injection" };
    }
  }
  return strictest;
}

function alertProviderFailure(error: LlmError) {
  const configurationProblem = error.kind === "not-configured" || error.kind === "unauthorized";
  void notifyOperationalIssue({
    key: `ai:${error.kind}:${error.status ?? ""}`,
    title: configurationProblem ? "AI assistant misconfigured" : "AI assistant provider error",
    summary: error.message,
    source: "/api/health-assistant",
    severity: configurationProblem || (error.status ?? 0) >= 500 ? "critical" : "warning",
    details: {
      kind: error.kind,
      status: error.status ?? "",
      providerCode: error.providerCode ?? "",
      providerMessage: error.providerMessage ?? "",
    },
    cooldownMs: 15 * 60_000,
  });
}

function failureResponse(error: LlmError) {
  switch (error.kind) {
    case "rate-limited":
      return NextResponse.json(
        { error: "The assistant is busy. Try again in a few minutes.", code: error.kind },
        { status: 429 },
      );
    case "not-configured":
    case "unauthorized":
      return NextResponse.json(
        { error: "The assistant is not available right now. Contact us if this keeps happening.", code: error.kind },
        { status: 503 },
      );
    case "bad-response":
      return NextResponse.json(
        { error: "The assistant gave an answer we could not read. Try again.", code: error.kind },
        { status: 502 },
      );
    default:
      return NextResponse.json(
        { error: "The assistant is not working right now. Try again in a few minutes.", code: error.kind },
        { status: 502 },
      );
  }
}

export async function GET(request: Request) {
  const deviceIdentity = resolveAiDeviceIdentity(request);
  const ip = getClientIp(request);
  const status = await getAiAccessStatus({ deviceKeys: deviceIdentity.deviceKeys, ip });
  const response = NextResponse.json(
    {
      blocked: status.blocked,
      blockedUntil: status.blockedUntil,
      retryAfterSeconds: status.retryAfterSeconds,
      quota: status.quota,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
  return attachAiDeviceCookie(response, deviceIdentity);
}

const NO_MEDICATION_DELIVERY_POLICY = `
MEDICATION DELIVERY AND ORDERING POLICY:
- RediHealth does NOT sell, prescribe, order, or deliver medications.
- If the user asks to order, buy, or get medicines delivered (or asks whether RediHealth delivers medicines), set "outOfScope": false, "responseKind": "platform_info", "urgency": "routine", "careLevel": "routine", "possibleCause": "", and clearly explain in the user's language that RediHealth does not order or deliver medications. Direct them to visit a nearby pharmacy using the Find help tool (/find-help) or ask a community health mediator (/mediatori) for help getting medicines or a prescription.

CONCISE COMPLETE SENTENCES POLICY:
- Keep every warning item under 160 characters as a complete sentence, every side effect item under 130 characters, purpose under 200 characters, benefitTimeline under 200 characters, stoppingGuidance under 280 characters, and confidenceReason under 200 characters. Never leave a sentence incomplete.`;

function trimAtCleanBoundary(value: unknown, maxLength: number): unknown {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  if (trimmed.length <= maxLength) return trimmed;
  const slice = trimmed.slice(0, maxLength);
  const sentenceMatches = Array.from(slice.matchAll(/[.!?](?:\s|$)/g));
  const lastSentence = sentenceMatches.at(-1);
  if (lastSentence && typeof lastSentence.index === "number" && lastSentence.index >= Math.floor(maxLength * 0.45)) {
    return slice.slice(0, lastSentence.index + 1).trim();
  }
  const lastSpace = slice.lastIndexOf(" ");
  if (lastSpace >= Math.floor(maxLength * 0.5)) {
    const clean = slice.slice(0, lastSpace).replace(/[,;:\s-]+$/, "").trim();
    return clean ? `${clean}.` : slice.trim();
  }
  return slice.trim();
}

/**
 * Prevents mid-word truncation before `parseAssistantReply` applies hard `.slice(0, maxLength)` limits
 * on structured medicine fields (e.g. `"vomit blo"`).
 */
function preventMidWordTruncation(rawText: string): string {
  try {
    const payload = JSON.parse(normalizeJsonPayload(rawText)) as Record<string, unknown>;
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) return rawText;

    if (typeof payload.confidenceReason === "string") {
      payload.confidenceReason = trimAtCleanBoundary(payload.confidenceReason, 240);
    }

    if (Array.isArray(payload.medicines)) {
      payload.medicines = payload.medicines.map((item) => {
        if (!item || typeof item !== "object" || Array.isArray(item)) return item;
        const med = { ...(item as Record<string, unknown>) };
        med.name = trimAtCleanBoundary(med.name, 160);
        med.activeIngredient = trimAtCleanBoundary(med.activeIngredient, 120);
        med.form = trimAtCleanBoundary(med.form, 80);
        med.strength = trimAtCleanBoundary(med.strength, 80);
        med.purpose = trimAtCleanBoundary(med.purpose, 240);
        med.morning = trimAtCleanBoundary(med.morning, 120);
        med.midday = trimAtCleanBoundary(med.midday, 120);
        med.evening = trimAtCleanBoundary(med.evening, 120);
        med.bedtime = trimAtCleanBoundary(med.bedtime, 120);
        med.duration = trimAtCleanBoundary(med.duration, 120);
        med.benefitTimeline = trimAtCleanBoundary(med.benefitTimeline, 240);
        med.stoppingGuidance = trimAtCleanBoundary(med.stoppingGuidance, 320);
        if (Array.isArray(med.warnings)) {
          med.warnings = med.warnings.map((w) => trimAtCleanBoundary(w, 200));
        }
        if (Array.isArray(med.sideEffects)) {
          med.sideEffects = med.sideEffects.map((s) => trimAtCleanBoundary(s, 160));
        }
        return med;
      });
    }

    return JSON.stringify(payload);
  } catch {
    return rawText;
  }
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rateLimit = await checkRateLimit(`health-assistant:${ip}`, { limit: 10, windowMs: 60_000 });
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Wait a moment and try again." },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
    );
  }

  let body: AssistantRequest;
  try {
    body = (await request.json()) as AssistantRequest;
  } catch {
    return NextResponse.json({ error: "Invalid request body. Please send valid JSON." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  const captchaError = await verifyRecaptcha(body.captchaToken, "health_assistant");
  if (captchaError) return captchaError;

  const mode = body.mode === "medicine_lookup" ? "medicine_lookup" : undefined;
  const medicineName = typeof body.medicineName === "string" ? body.medicineName.trim() : "";
  const symptoms = typeof body.symptoms === "string" ? body.symptoms.trim() : "";
  const lang = typeof body.lang === "string" && isSupportedLang(body.lang) ? body.lang : DEFAULT_LANG;
  const prescriptionContext = typeof body.prescriptionContext === "string" ? body.prescriptionContext.trim() : "";
  const imageData = typeof body.prescription?.data === "string" ? body.prescription.data : "";
  const imageMimeType = typeof body.prescription?.mimeType === "string" ? body.prescription.mimeType : "";

  if (imageData && (!/^image\/(jpeg|png|webp)$/.test(imageMimeType) || imageData.length > MAX_IMAGE_DATA_LENGTH)) {
    return NextResponse.json(
      { error: "Choose a clearer JPEG, PNG or WebP image under 4 MB.", code: "image-too-large" },
      { status: 400 },
    );
  }

  const isMedicineLookup = mode === "medicine_lookup";

  if (isMedicineLookup && !medicineName) {
    return NextResponse.json({ error: "Enter the name of the medicine." }, { status: 400 });
  }

  if (!isMedicineLookup && !symptoms && !imageData) {
    return NextResponse.json({ error: "Describe the symptoms or add a photo of the prescription." }, { status: 400 });
  }

  if (
    medicineName.length > 240 ||
    symptoms.length > MAX_TEXT_LENGTH ||
    prescriptionContext.length > MAX_TEXT_LENGTH
  ) {
    return NextResponse.json({ error: "Make your message shorter." }, { status: 400 });
  }

  // Checked before the LLM and before lockouts in every language so emergency 112 guidance is never blocked.
  if (
    detectEmergencyText(medicineName) ||
    detectEmergencyText(symptoms) ||
    detectEmergencyText(prescriptionContext)
  ) {
    return NextResponse.json(buildEmergencyResponse(lang));
  }

  const deviceIdentity = resolveAiDeviceIdentity(request);
  const respondWithCookie = (response: NextResponse) => attachAiDeviceCookie(response, deviceIdentity);

  const accessStatus = await getAiAccessStatus({ deviceKeys: deviceIdentity.deviceKeys, ip });
  if (accessStatus.blocked) {
    return respondWithCookie(
      NextResponse.json(
        {
          error: "The AI assistant is disabled on this device for 72 hours due to abuse.",
          code: "device_blocked",
          blocked: true,
          blockedUntil: accessStatus.blockedUntil,
          retryAfterSeconds: accessStatus.retryAfterSeconds,
        },
        { status: 403, headers: { "Retry-After": String(accessStatus.retryAfterSeconds) } },
      ),
    );
  }

  const parsedHistoryEntries = parseHistory(body.history);
  const historyContents = parsedHistoryEntries.map((entry) => entry.content);

  const safety = evaluateCombinedSafety([symptoms, medicineName, prescriptionContext, ...historyContents]);
  if (safety.action === "block_immediately") {
    const abuseResult = await recordAiAbuseEvent({
      deviceKeys: deviceIdentity.deviceKeys,
      ip,
      immediateBlock: true,
      reason: safety.category,
    });
    return respondWithCookie(
      NextResponse.json(
        {
          error: "The AI assistant has been disabled on this device for 72 hours due to abusive content.",
          code: "device_blocked",
          interrupted: true,
          blocked: true,
          blockedUntil: abuseResult.blockedUntil,
          retryAfterSeconds: abuseResult.retryAfterSeconds,
        },
        { status: 403, headers: { "Retry-After": String(abuseResult.retryAfterSeconds) } },
      ),
    );
  }

  if (safety.action === "warn") {
    const abuseResult = await recordAiAbuseEvent({
      deviceKeys: deviceIdentity.deviceKeys,
      ip,
      immediateBlock: false,
      reason: safety.category,
    });
    if (abuseResult.blocked) {
      return respondWithCookie(
        NextResponse.json(
          {
            error: "The AI assistant has been disabled on this device for 72 hours due to repeated abuse.",
            code: "device_blocked",
            interrupted: true,
            blocked: true,
            blockedUntil: abuseResult.blockedUntil,
            retryAfterSeconds: abuseResult.retryAfterSeconds,
          },
          { status: 403, headers: { "Retry-After": String(abuseResult.retryAfterSeconds) } },
        ),
      );
    }
    return respondWithCookie(
      NextResponse.json(
        {
          error: "Please keep your message respectful and focused on health.",
          code: "abuse_warning",
          interrupted: true,
          strikesRemaining: abuseResult.strikesRemaining,
        },
        { status: 422 },
      ),
    );
  }

  if (accessStatus.quota.remaining <= 0) {
    return respondWithCookie(
      NextResponse.json(
        {
          error: "Daily AI assistant usage limit reached on this device.",
          code: "daily_token_limit",
          quota: accessStatus.quota,
          retryAfterSeconds: accessStatus.retryAfterSeconds,
        },
        { status: 429, headers: { "Retry-After": String(accessStatus.retryAfterSeconds) } },
      ),
    );
  }

  const hasImage = !isMedicineLookup && Boolean(imageData);

  // Deterministically block clearly off-topic current-turn requests before calling the LLM,
  // including when an image is attached. Prior off-topic turns in history are stripped below
  // rather than penalized so legitimate health follow-ups after an out-of-scope reply still work.
  const currentTurnOffTopicInputs = [symptoms, prescriptionContext].filter(Boolean);
  if (!isMedicineLookup && currentTurnOffTopicInputs.some((part) => detectOffTopicRequest(part))) {
    const offTopicOutcome = await recordOffTopicStrike({ deviceKeys: deviceIdentity.deviceKeys, ip });
    if (offTopicOutcome.outcome === "blocked") {
      return respondWithCookie(
        NextResponse.json(
          {
            error: "The AI assistant has been disabled on this device for 72 hours due to repeated misuse.",
            code: "device_blocked",
            interrupted: true,
            blocked: true,
            blockedUntil: offTopicOutcome.blockedUntil,
            retryAfterSeconds: offTopicOutcome.retryAfterSeconds,
          },
          { status: 403, headers: { "Retry-After": String(offTopicOutcome.retryAfterSeconds) } },
        ),
      );
    }
    if (offTopicOutcome.outcome === "warn") {
      return respondWithCookie(
        NextResponse.json(
          {
            error: "Please keep your message focused on medical terms, symptoms, or RediHealth.",
            code: "abuse_warning",
            interrupted: true,
            strikesRemaining: offTopicOutcome.strikesRemaining,
          },
          { status: 422 },
        ),
      );
    }
    return respondWithCookie(NextResponse.json(buildOutOfScopeResponse(lang)));
  }

  const parsedHistory = parsedHistoryEntries
    .filter((entry) => !detectOffTopicRequest(entry.content))
    .map((entry) => entry.formatted);

  const baseSystem = isMedicineLookup
    ? buildMedicineLookupSystemInstruction(lang)
    : hasImage
      ? buildVisionSystemInstruction(lang)
      : buildSystemInstruction(lang);
  const system = `${baseSystem}\n${NO_MEDICATION_DELIVERY_POLICY}`;
  const userText = isMedicineLookup
    ? buildMedicineLookupUserText({ medicineName, prescriptionContext })
    : hasImage
      ? buildVisionUserText({ symptoms, history: parsedHistory, prescriptionContext })
      : buildUserText({ symptoms, history: parsedHistory, prescriptionContext });

  const maxTokens = hasImage || isMedicineLookup ? 2048 : 900;
  const estimatedTokens = Math.min(
    2_500,
    Math.max(300, estimateTokenCount(`${system}\n${userText}`, hasImage)),
  );
  const reservation = await reserveAiTokenBudget({
    deviceKeys: deviceIdentity.deviceKeys,
    ip,
    estimatedTokens,
  });
  if (!reservation.allowed) {
    return respondWithCookie(
      NextResponse.json(
        {
          error: "Daily AI assistant usage limit reached on this device.",
          code: "daily_token_limit",
          quota: reservation.quota,
          retryAfterSeconds: reservation.retryAfterSeconds,
        },
        { status: 429, headers: { "Retry-After": String(reservation.retryAfterSeconds) } },
      ),
    );
  }

  let generated: { text: string; model: string; usage?: { inputTokens: number; outputTokens: number; totalTokens: number } };
  try {
    generated = await generateText({
      system,
      text: userText,
      image: hasImage ? { mimeType: imageMimeType, data: imageData } : undefined,
      maxTokens,
    });
  } catch (error) {
    await reconcileAiTokenUsage({
      deviceKeys: deviceIdentity.deviceKeys,
      ip,
      reservedTokens: reservation.reservedTokens,
      actualTokens: 0,
    });
    if (!(error instanceof LlmError)) throw error;
    console.error("AI assistant request failed", error.kind, error.status ?? "", error.providerCode ?? "");
    alertProviderFailure(error);
    return respondWithCookie(failureResponse(error));
  }

  const tokensUsed =
    generated.usage?.totalTokens ??
    estimateTokenCount(`${system}\n${userText}\n${generated.text}`, hasImage);
  const updatedQuota = await reconcileAiTokenUsage({
    deviceKeys: deviceIdentity.deviceKeys,
    ip,
    reservedTokens: reservation.reservedTokens,
    actualTokens: tokensUsed,
  });

  try {
    const cleanReplyText = preventMidWordTruncation(generated.text);
    const parsed = parseAssistantReply(cleanReplyText, lang, { hasImage, isMedicineLookup });
    if (parsed.outOfScope) {
      await recordOffTopicStrike({ deviceKeys: deviceIdentity.deviceKeys, ip });
    }
    return respondWithCookie(NextResponse.json({ ...parsed, quota: updatedQuota }));
  } catch {
    console.error("AI assistant returned a reply that is not valid JSON");
    alertProviderFailure(new LlmError("bad-response", "The AI provider returned a reply that could not be parsed."));
    return respondWithCookie(failureResponse(new LlmError("bad-response", "unreadable")));
  }
}
