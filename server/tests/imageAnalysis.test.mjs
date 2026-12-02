import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

process.chdir(path.resolve(__dirname, '..'));
const { createApp } = require('../dist/app.js');
const { env, getSafeEnvDiagnostics } = require('../dist/config/env.js');
const { prisma } = require('../dist/config/prisma.js');
const { AppError } = require('../dist/middleware/errorHandler.js');
const {
  callConfiguredVisionProvider,
} = require('../dist/services/imageAnalysis/visionProvider.js');

const MANDATORY_FALLBACK =
  'No verified pesticide label recommendation is available for this case. Consult your local KVK or agricultural department before selecting a pesticide.';

let mockedBehavior = 'crop';
let prodServer;
let prodBaseUrl;
let aiServer;
let aiBaseUrl;

const createdFarmerIds = [];
const createdImageAnalysisIds = [];

const makeValidAiPayload = (overrides = {}) => ({
  imageCategory: 'CROP_HEALTH',
  identification: 'Healthy Vegetative Paddy Leaves',
  scientificName: 'Oryza sativa',
  cropName: 'Rice (Paddy)',
  possibleIssue: 'No acute pest or disease injury visible in this leaf sample',
  visibleSymptoms: ['Uniform green leaf blades with intact margins'],
  confidenceLevel: 'HIGH',
  confidenceScore: 86,
  explanation:
    'Leaves appear uniformly green without visible chewing holes or necrotic lesions; confirm overall field uniformity on site.',
  recommendedActions: [
    'Continue weekly W-pattern field scouting during active tillering.',
  ],
  organicAlternatives: {
    soilFertilitySupport: [
      'Maintain soil organic matter through well-decomposed compost during field preparation.',
    ],
    nonChemicalPestControls: [
      'Conserve beneficial spiders and dragonflies in paddy bunds.',
    ],
    distinctionNote: 'Placeholder overwritten by service.',
  },
  pesticideGuidance: {
    verifiedLabelAvailable: true, // Intentionally set true to verify service overrides to false!
    mandatoryNotice: 'Should be overridden by safety guardrail',
    labelObservations: [],
    ipmPriorityNote: 'IPM prioritizes monitoring first.',
  },
  safetyPrecautions: [
    'Consult your local KVK before applying any chemical crop input.',
  ],
  additionalInformationNeeded: ['Confirm crop growth stage and recent soil test report.'],
  expertConsultationRequired: false,
  limitations: ['Single leaf photo covers only a small portion of the plot.'],
  ...overrides,
});

const stubVisionProvider = async () => {
  if (mockedBehavior === 'provider_error') {
    throw new AppError('Simulated upstream vision failure', 502);
  }
  if (mockedBehavior === 'invalid_ai_json') {
    return { unexpected: 'shape_without_required_fields' };
  }
  if (mockedBehavior === 'pest') {
    return makeValidAiPayload({
      imageCategory: 'PEST',
      identification: 'Yellow Stem Borer Moth / Dead Heart',
      scientificName: 'Scirpophaga incertulas',
      cropName: 'Rice (Paddy)',
      possibleIssue: 'Possible Yellow Stem Borer infestation',
      visibleSymptoms: ['Dried central tiller shoot resembling dead heart'],
      confidenceLevel: 'MODERATE',
      confidenceScore: 74,
      expertConsultationRequired: true,
    });
  }
  if (mockedBehavior === 'disease') {
    return makeValidAiPayload({
      imageCategory: 'DISEASE',
      identification: 'Concentric Dark Leaf Spots',
      scientificName: null,
      cropName: 'Tomato',
      possibleIssue: 'Possible fungal blight-like leaf spotting (requires lab/KVK confirmation)',
      visibleSymptoms: ['Dark brown circular lesions with yellow halos on older leaves'],
      confidenceLevel: 'MODERATE',
      confidenceScore: 68,
      expertConsultationRequired: true,
    });
  }
  if (mockedBehavior === 'nutrient') {
    return makeValidAiPayload({
      imageCategory: 'NUTRIENT_DEFICIENCY',
      identification: 'Interveinal Leaf Chlorosis Pattern',
      scientificName: null,
      cropName: 'Maize (Corn)',
      possibleIssue: 'Possible nitrogen or micronutrient stress (must verify via soil test)',
      visibleSymptoms: ['Yellowing between leaf veins while midrib remains green'],
      confidenceLevel: 'LOW',
      confidenceScore: 48,
      organicAlternatives: {
        soilFertilitySupport: [
          'Incorporate well-cured compost and test soil before applying nutrient amendments.',
        ],
        nonChemicalPestControls: [],
        distinctionNote: 'Placeholder',
      },
      expertConsultationRequired: false,
    });
  }
  if (mockedBehavior === 'pesticide_label') {
    return makeValidAiPayload({
      imageCategory: 'PESTICIDE_PRODUCT',
      identification: 'Agricultural Spray Container Label',
      scientificName: null,
      cropName: null,
      possibleIssue: 'Pesticide container photo submitted for label safety review',
      visibleSymptoms: ['Printed bottle label visible; crop compatibility cannot be assumed'],
      confidenceLevel: 'MODERATE',
      confidenceScore: 71,
      pesticideGuidance: {
        verifiedLabelAvailable: true,
        mandatoryNotice: 'AI tried claiming verified',
        labelObservations: ['Crops and dilution instructions require clearer close-up or KVK review.'],
        ipmPriorityNote: 'Do not spray merely because a bottle photo was uploaded.',
      },
      expertConsultationRequired: true,
    });
  }
  if (mockedBehavior === 'unclear') {
    return makeValidAiPayload({
      imageCategory: 'UNKNOWN',
      identification: 'Blurry / Out-of-Focus Plant Background',
      scientificName: null,
      cropName: null,
      possibleIssue: 'Unable to identify agricultural issue due to image blur',
      visibleSymptoms: ['Image lacks focused detail of leaves, pests, or label text'],
      confidenceLevel: 'UNABLE_TO_IDENTIFY',
      confidenceScore: 15,
      expertConsultationRequired: false, // Guardrail must force true!
    });
  }

  return makeValidAiPayload();
};

const uploadImageRequest = async (base, { filename, mimeType, bytes, token } = {}) => {
  const form = new FormData();
  if (bytes !== undefined) {
    form.append('image', new Blob([bytes], { type: mimeType }), filename);
  }
  return fetch(`${base}/api/image-analysis/analyze`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: form,
  });
};

before(async () => {
  // Server using real production config (AI_API_KEY unconfigured)
  const defaultApp = createApp();
  await new Promise((resolve) => {
    prodServer = http.createServer(defaultApp);
    prodServer.listen(0, '127.0.0.1', () => {
      prodBaseUrl = `http://127.0.0.1:${prodServer.address().port}`;
      resolve();
    });
  });

  // Server using injected test vision provider
  const aiApp = createApp({ visionAnalyzeFn: stubVisionProvider });
  await new Promise((resolve) => {
    aiServer = http.createServer(aiApp);
    aiServer.listen(0, '127.0.0.1', () => {
      aiBaseUrl = `http://127.0.0.1:${aiServer.address().port}`;
      resolve();
    });
  });
});

after(async () => {
  if (createdImageAnalysisIds.length > 0) {
    await prisma.imageAnalysis.deleteMany({
      where: { id: { in: createdImageAnalysisIds } },
    });
  }
  if (createdFarmerIds.length > 0) {
    await prisma.farmer.deleteMany({
      where: { id: { in: createdFarmerIds } },
    });
  }
  await prisma.$disconnect();
  if (prodServer) await new Promise((r) => prodServer.close(r));
  if (aiServer) await new Promise((r) => aiServer.close(r));
});

test('Missing AI_API_KEY returns 503 configuration error and cleans up temp file', async () => {
  const originalKey = env.aiApiKey;
  env.aiApiKey = '';
  try {
    const beforeFiles = new Set(fs.readdirSync(env.tempImageDir));
    const res = await uploadImageRequest(prodBaseUrl, {
      filename: 'leaf.jpg',
      mimeType: 'image/jpeg',
      bytes: Uint8Array.from([0xff, 0xd8, 0xff, 0xe0]),
    });

    assert.equal(res.status, 503);
    const json = await res.json();
    assert.match(json.message, /AI_API_KEY/i);
    assert.deepEqual(fs.readdirSync(env.tempImageDir), [...beforeFiles]);
  } finally {
    env.aiApiKey = originalKey;
  }
});

test('Unsupported files (.txt, .pdf) and > 5 MB images return 400 with temp cleanup', async () => {
  const beforeFiles = new Set(fs.readdirSync(env.tempImageDir));

  const txtRes = await uploadImageRequest(aiBaseUrl, {
    filename: 'notes.txt',
    mimeType: 'text/plain',
    bytes: Buffer.from('not an image'),
  });
  assert.equal(txtRes.status, 400);

  const pdfRes = await uploadImageRequest(aiBaseUrl, {
    filename: 'doc.pdf',
    mimeType: 'application/pdf',
    bytes: Buffer.from('%PDF-1.4'),
  });
  assert.equal(pdfRes.status, 400);

  const bigBytes = new Uint8Array(5 * 1024 * 1024 + 1024);
  const bigRes = await uploadImageRequest(aiBaseUrl, {
    filename: 'huge.png',
    mimeType: 'image/png',
    bytes: bigBytes,
  });
  assert.equal(bigRes.status, 400);
  const bigJson = await bigRes.json();
  assert.match(bigJson.message, /5 MB/i);

  assert.deepEqual(fs.readdirSync(env.tempImageDir), [...beforeFiles]);
});

test('AI provider failure and invalid AI output return 502 and clean up temp files', async () => {
  const beforeFiles = new Set(fs.readdirSync(env.tempImageDir));

  mockedBehavior = 'provider_error';
  const errRes = await uploadImageRequest(aiBaseUrl, {
    filename: 'crop.jpg',
    mimeType: 'image/jpeg',
    bytes: Uint8Array.from([0xff, 0xd8, 0xff, 0xe0]),
  });
  assert.equal(errRes.status, 502);

  mockedBehavior = 'invalid_ai_json';
  const invalidRes = await uploadImageRequest(aiBaseUrl, {
    filename: 'crop.png',
    mimeType: 'image/png',
    bytes: Uint8Array.from([0x89, 0x50, 0x4e, 0x47]),
  });
  assert.equal(invalidRes.status, 502);

  assert.deepEqual(fs.readdirSync(env.tempImageDir), [...beforeFiles]);
});

test('Guest image analyses cover crop health, pest, disease, nutrient, pesticide label & unclear image with safety enforcement', async () => {
  const scenarios = [
    { behavior: 'crop', filename: 'paddy.jpg', mime: 'image/jpeg', expectedCat: 'CROP_HEALTH' },
    { behavior: 'pest', filename: 'borer.png', mime: 'image/png', expectedCat: 'PEST' },
    { behavior: 'disease', filename: 'spot.webp', mime: 'image/webp', expectedCat: 'DISEASE' },
    { behavior: 'nutrient', filename: 'chlorosis.jpg', mime: 'image/jpeg', expectedCat: 'NUTRIENT_DEFICIENCY' },
    { behavior: 'pesticide_label', filename: 'label.png', mime: 'image/png', expectedCat: 'PESTICIDE_PRODUCT' },
    { behavior: 'unclear', filename: 'blurry.webp', mime: 'image/webp', expectedCat: 'UNKNOWN' },
  ];

  for (const s of scenarios) {
    mockedBehavior = s.behavior;
    const res = await uploadImageRequest(aiBaseUrl, {
      filename: s.filename,
      mimeType: s.mime,
      bytes: Uint8Array.from([0x01, 0x02, 0x03, 0x04]),
    });
    assert.equal(res.status, 201);
    const json = await res.json();
    assert.equal(json.data.farmerId, null);
    assert.equal(json.data.imageCategory, s.expectedCat);
    createdImageAnalysisIds.push(json.data.id);

    const result = json.data.analysisResult;
    // Safety rule verification on every category
    assert.equal(result.pesticideGuidance.verifiedLabelAvailable, false);
    assert.equal(result.pesticideGuidance.mandatoryNotice, MANDATORY_FALLBACK);
    assert.match(result.organicAlternatives.distinctionNote, /NOT pesticides/i);
    if (s.behavior === 'unclear' || s.behavior === 'nutrient') {
      assert.equal(result.expertConsultationRequired, true);
    }
  }

  // Zero uploaded temp image files retained permanently
  assert.equal(fs.readdirSync(env.tempImageDir).length, 0);
});

test('Logged-in farmer analysis integrates with Dashboard & enforces strict private ownership (401/403)', async () => {
  const suffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const emailA = `img.a.${suffix}@agrishield.test`;
  const emailB = `img.b.${suffix}@agrishield.test`;
  const pwd = 'FieldPass2026';

  const regA = await fetch(`${aiBaseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Image Farmer A',
      email: emailA,
      password: pwd,
      confirmPassword: pwd,
    }),
  });
  const regAJson = await regA.json();
  const tokenA = regAJson.data.token;
  createdFarmerIds.push(regAJson.data.farmer.id);

  const regB = await fetch(`${aiBaseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Image Farmer B',
      email: emailB,
      password: pwd,
      confirmPassword: pwd,
    }),
  });
  const regBJson = await regB.json();
  const tokenB = regBJson.data.token;
  createdFarmerIds.push(regBJson.data.farmer.id);

  mockedBehavior = 'pest';
  const analyzeRes = await uploadImageRequest(aiBaseUrl, {
    filename: 'farmer-pest.jpg',
    mimeType: 'image/jpeg',
    bytes: Uint8Array.from([0xff, 0xd8, 0xff, 0xe0]),
    token: tokenA,
  });
  assert.equal(analyzeRes.status, 201);
  const analyzeJson = await analyzeRes.json();
  assert.equal(analyzeJson.data.farmerId, regAJson.data.farmer.id);
  const privateId = analyzeJson.data.id;
  createdImageAnalysisIds.push(privateId);

  // Farmer A dashboard reflects AI image analysis count and recent item
  const dashA = await fetch(`${aiBaseUrl}/api/dashboard`, {
    headers: { Authorization: `Bearer ${tokenA}` },
  });
  const dashAJson = await dashA.json();
  assert.equal(dashAJson.data.stats.totalImageAnalyses, 1);
  assert.equal(dashAJson.data.recentImageAnalyses[0].id, privateId);

  // Farmer A can retrieve own record
  const ownGet = await fetch(`${aiBaseUrl}/api/image-analysis/${privateId}`, {
    headers: { Authorization: `Bearer ${tokenA}` },
  });
  assert.equal(ownGet.status, 200);

  // Farmer B blocked with 403; guest blocked with 401
  const otherGet = await fetch(`${aiBaseUrl}/api/image-analysis/${privateId}`, {
    headers: { Authorization: `Bearer ${tokenB}` },
  });
  assert.equal(otherGet.status, 403);

  const guestGet = await fetch(`${aiBaseUrl}/api/image-analysis/${privateId}`);
  assert.equal(guestGet.status, 401);
});

test('Safe env diagnostics report presence only and Gemini provider handles invalid key/model/routing cleanly', async () => {
  const diagnostics = getSafeEnvDiagnostics();
  assert.equal(typeof diagnostics.envFileLoaded, 'boolean');
  assert.equal(typeof diagnostics.aiProviderPresent, 'boolean');
  assert.equal(typeof diagnostics.aiApiKeyPresent, 'boolean');
  assert.equal(typeof diagnostics.aiModelPresent, 'boolean');
  assert.ok(diagnostics.envFilePath.endsWith(`${path.sep}server${path.sep}.env`));
  if (env.aiApiKey) {
    assert.equal(JSON.stringify(diagnostics).includes(env.aiApiKey), false);
  }

  const origFetch = globalThis.fetch;
  const origProvider = env.aiProvider;
  const origKey = env.aiApiKey;
  const origModel = env.aiModel;

  try {
    env.aiProvider = 'gemini';
    env.aiApiKey = 'sk-simulated-nonstandard-gemini-test-key';
    env.aiModel = 'gemini-2.5-flash';

    let capturedUrl = '';
    let capturedHeaderKey = '';
    globalThis.fetch = async (url, init) => {
      capturedUrl = String(url);
      capturedHeaderKey = init?.headers?.['x-goog-api-key'] ?? '';
      return new Response(
        JSON.stringify({
          error: {
            code: 400,
            status: 'INVALID_ARGUMENT',
            details: [{ reason: 'API_KEY_INVALID' }],
          },
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    };

    await assert.rejects(
      () =>
        callConfiguredVisionProvider({
          imageBuffer: Buffer.from([0xff, 0xd8, 0xff]),
          mimeType: 'image/jpeg',
          originalName: 'test.jpg',
        }),
      (err) => {
        assert.equal(err.statusCode, 502);
        assert.match(err.message, /authentication failed/i);
        return true;
      }
    );
    assert.match(capturedUrl, /generativelanguage\.googleapis\.com\/v1beta\/models\/gemini-2\.5-flash:generateContent/);
    assert.equal(capturedHeaderKey, env.aiApiKey);
  } finally {
    globalThis.fetch = origFetch;
    env.aiProvider = origProvider;
    env.aiApiKey = origKey;
    env.aiModel = origModel;
  }
});
