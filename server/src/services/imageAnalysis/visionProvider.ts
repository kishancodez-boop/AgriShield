import { env } from '../../config/env';
import { AppError } from '../../middleware/errorHandler';

export interface VisionAnalyzeParams {
  imageBuffer: Buffer;
  mimeType: string;
  originalName: string;
}

export type VisionAnalyzeFn = (params: VisionAnalyzeParams) => Promise<unknown>;

const AGRICULTURAL_VISION_PROMPT = `You are AgriShield's Agricultural Image Analysis Assistant.
Inspect ONLY the uploaded image and return STRICT JSON matching the exact schema below.

SAFETY AND ACCURACY RULES:
1. Never invent pesticide brand names, chemical active ingredients, dosages, dilution rates, waiting periods (PHI), re-entry intervals (REI), or PPE specifications not visibly legible in the image.
2. Never recommend a chemical pesticide. Always set "verifiedLabelAvailable": false and set "mandatoryNotice" to:
   "No verified pesticide label recommendation is available for this case. Consult your local KVK or agricultural department before selecting a pesticide."
3. If the image shows a pesticide bottle/container label, describe ONLY what is visibly readable in "labelObservations" (and if blurry/unclear, ask the farmer to upload a clearer image). Never assume it is suitable for their crop.
4. Distinguish clearly between:
   - What is directly visible ("visibleSymptoms")
   - What is a possible diagnosis ("possibleIssue" — never claim confirmed lab diagnosis solely from an image)
   - What needs field/expert verification ("additionalInformationNeeded", "expertConsultationRequired")
5. For "organicAlternatives", strictly separate soil fertility support (compost, vermicompost, green manure, biofertilizers) from non-chemical/biological pest controls. Never describe compost as a pesticide and never promise a guaranteed cure.
6. If the image is blurry, non-agricultural, dark, or ambiguous, use "UNKNOWN" or "OTHER", set "confidenceLevel" to "LOW" or "UNABLE_TO_IDENTIFY", explain uncertainty honestly, and set "expertConsultationRequired": true.

RETURN EXACTLY THIS JSON OBJECT STRUCTURE (NO MARKDOWN):
{
  "imageCategory": "CROP_HEALTH" | "PEST" | "DISEASE" | "NUTRIENT_DEFICIENCY" | "CROP_STRESS" | "PESTICIDE_PRODUCT" | "OTHER" | "UNKNOWN",
  "identification": "Concise name of what appears in the image or Unable to reliably identify",
  "scientificName": "Latin name if reliably known, else null",
  "cropName": "Crop name if clearly identifiable, else null",
  "possibleIssue": "Possible crop problem or condition observed (framed carefully as hypothesis)",
  "visibleSymptoms": ["Only visual observations directly visible in the image"],
  "confidenceLevel": "HIGH" | "MODERATE" | "LOW" | "UNABLE_TO_IDENTIFY",
  "confidenceScore": 0-100 number (visual indicator only, not calibrated probability),
  "explanation": "Clear explanation separating visible features, possible causes, and what still needs verification",
  "recommendedActions": ["Safe IPM-first field scouting, cultural, or inspection steps"],
  "organicAlternatives": {
    "soilFertilitySupport": ["Relevant soil fertility practices if applicable"],
    "nonChemicalPestControls": ["Relevant cultural, mechanical, biological IPM controls if applicable"],
    "distinctionNote": "Clear statement separating soil fertility inputs from pest control methods"
  },
  "pesticideGuidance": {
    "verifiedLabelAvailable": false,
    "mandatoryNotice": "No verified pesticide label recommendation is available for this case. Consult your local KVK or agricultural department before selecting a pesticide.",
    "labelObservations": ["Only if a pesticide label is shown; else empty array []"],
    "ipmPriorityNote": "IPM prioritizes monitoring and non-chemical options first."
  },
  "safetyPrecautions": ["General farmer/KVK verification and container-label cautions"],
  "additionalInformationNeeded": ["Follow-up field details needed such as soil test, crop stage, or closer leaf photo"],
  "expertConsultationRequired": true,
  "limitations": ["Explicit limitations of image-only visual inspection"]
}`;

const stripMarkdownJsonFences = (rawText: string): string => {
  const trimmed = rawText.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1].trim() : trimmed;
};

const parseProviderJson = (rawText: string): unknown => {
  const cleaned = stripMarkdownJsonFences(rawText);
  try {
    return JSON.parse(cleaned);
  } catch {
    throw new AppError(
      'AI vision response could not be parsed as valid structured JSON. Please retry with a clear agricultural photo.',
      502
    );
  }
};

const isPlaceholderKey = (key: string): boolean => {
  const normalized = key.trim().replace(/^['"]|['"]$/g, '').toLowerCase();
  return (
    normalized === '' ||
    normalized.includes('your-vision-ai-api-key') ||
    normalized.includes('your_api_key') ||
    normalized.includes('replace-with') ||
    normalized.includes('placeholder')
  );
};

interface GeminiErrorBody {
  error?: {
    code?: number;
    status?: string;
    message?: string;
    details?: Array<{ reason?: string }>;
  };
}

const parseGeminiErrorInfo = async (
  response: Response
): Promise<{ statusCode?: string; reason?: string }> => {
  try {
    const errJson = (await response.json()) as GeminiErrorBody;
    const reason = errJson.error?.details?.find((d) => d.reason)?.reason;
    return {
      statusCode: errJson.error?.status,
      reason,
    };
  } catch {
    return {};
  }
};

const callGeminiVision = async (
  params: VisionAnalyzeParams,
  apiKey: string,
  model: string
): Promise<unknown> => {
  const endpoint =
    env.aiApiUrl ||
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: AGRICULTURAL_VISION_PROMPT },
            {
              inlineData: {
                mimeType: params.mimeType,
                data: params.imageBuffer.toString('base64'),
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    }),
    signal: AbortSignal.timeout(30000),
  });

  if (!response.ok) {
    const { statusCode, reason } = await parseGeminiErrorInfo(response);
    console.error(
      `[VisionProvider] Gemini API request failed: httpStatus=${response.status} status=${statusCode ?? 'UNKNOWN'} reason=${reason ?? 'NONE'}`
    );

    if (
      response.status === 401 ||
      response.status === 403 ||
      reason === 'API_KEY_INVALID'
    ) {
      throw new AppError(
        'AI Vision API authentication failed. Please verify AI_API_KEY in server/.env.',
        502
      );
    }
    if (response.status === 404) {
      throw new AppError(
        'Configured Gemini AI_MODEL was not found or is unsupported. Please verify AI_MODEL in server/.env.',
        502
      );
    }
    if (response.status === 429) {
      throw new AppError(
        'AI Vision rate limit or quota exceeded. Please wait a moment and try again.',
        429
      );
    }
    throw new AppError(
      `AI Vision provider returned an error (HTTP ${response.status}). Please try again later.`,
      502
    );
  }

  const body = (await response.json()) as {
    promptFeedback?: { blockReason?: string };
    candidates?: Array<{
      finishReason?: string;
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const textOutput = body.candidates?.[0]?.content?.parts
    ?.map((p) => p.text ?? '')
    .join('')
    .trim();

  if (!textOutput) {
    const blockReason =
      body.promptFeedback?.blockReason || body.candidates?.[0]?.finishReason;
    console.error(
      `[VisionProvider] Gemini returned empty response: reason=${blockReason ?? 'NONE'}`
    );
    throw new AppError(
      'AI Vision provider returned an empty response. Please try again with a clearer image.',
      502
    );
  }

  return parseProviderJson(textOutput);
};

const callOpenAiVision = async (
  params: VisionAnalyzeParams,
  apiKey: string,
  model: string
): Promise<unknown> => {
  const endpoint = env.aiApiUrl || 'https://api.openai.com/v1/chat/completions';
  const dataUri = `data:${params.mimeType};base64,${params.imageBuffer.toString(
    'base64'
  )}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: AGRICULTURAL_VISION_PROMPT,
        },
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `Analyze this uploaded agricultural image (${params.originalName}). Return only valid JSON.`,
            },
            {
              type: 'image_url',
              image_url: { url: dataUri },
            },
          ],
        },
      ],
    }),
    signal: AbortSignal.timeout(30000),
  });

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new AppError(
        'AI Vision API authentication failed. Please verify AI_API_KEY in server/.env.',
        502
      );
    }
    if (response.status === 429) {
      throw new AppError(
        'AI Vision rate limit or quota exceeded. Please wait a moment and try again.',
        429
      );
    }
    throw new AppError(
      `AI Vision provider returned an error (HTTP ${response.status}). Please try again later.`,
      502
    );
  }

  const body = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const textOutput = body.choices?.[0]?.message?.content?.trim();

  if (!textOutput) {
    throw new AppError(
      'AI Vision provider returned an empty response. Please try again with a clearer image.',
      502
    );
  }

  return parseProviderJson(textOutput);
};

export const callConfiguredVisionProvider: VisionAnalyzeFn = async (
  params
): Promise<unknown> => {
  const apiKey = env.aiApiKey;
  if (isPlaceholderKey(apiKey)) {
    console.warn('[VisionProvider] Configuration rejected:', {
      aiProvider: env.aiProvider,
      aiProviderPresent: Boolean(env.aiProvider),
      aiApiKeyPresent: Boolean(apiKey),
      aiModelPresent: Boolean(env.aiModel),
      isPlaceholder: true,
    });
    throw new AppError(
      'AI Vision service is not configured. Add AI_API_KEY and AI_MODEL in server/.env and restart the backend server.',
      503
    );
  }

  const model = env.aiModel || 'gemini-3.5-flash-lite';
  const useOpenAi =
    env.aiProvider === 'openai' ||
    (env.aiProvider !== 'gemini' &&
      (apiKey.startsWith('sk-') || model.toLowerCase().startsWith('gpt-')));

  try {
    if (useOpenAi) {
      return await callOpenAiVision(params, apiKey, model);
    }
    return await callGeminiVision(params, apiKey, model);
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    if (
      err instanceof Error &&
      (err.name === 'TimeoutError' || err.name === 'AbortError')
    ) {
      throw new AppError(
        'AI Vision request timed out. Please retry with a smaller or clearer image.',
        504
      );
    }
    throw new AppError(
      'Failed to communicate with the external AI Vision service. Check network access and configuration.',
      502
    );
  }
};
