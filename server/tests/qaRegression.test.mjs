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
const { default: app } = require('../dist/app.js');
const { env } = require('../dist/config/env.js');
const { prisma } = require('../dist/config/prisma.js');

let server;
let baseUrl;

const createdSoilTestIds = [];
const createdAdvisoryIds = [];
const createdPestObservationIds = [];
const uploadedDiskFiles = [];

const baseSoilPayload = {
  ph: 6.5,
  electricalConductivity: 0.45,
  organicCarbon: 0.65,
  nitrogen: 320,
  phosphorus: 18,
  potassium: 190,
  nutrientUnits: {
    ph: 'pH scale (0–14)',
    electricalConductivity: 'dS/m',
    organicCarbon: '%',
    nitrogen: 'kg/ha',
    phosphorus: 'kg/ha',
    potassium: 'kg/ha',
  },
};

before(async () => {
  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      baseUrl = `http://127.0.0.1:${address.port}`;
      resolve();
    });
  });
});

after(async () => {
  if (createdAdvisoryIds.length > 0) {
    await prisma.advisory.deleteMany({ where: { id: { in: createdAdvisoryIds } } });
  }
  if (createdPestObservationIds.length > 0) {
    await prisma.pestObservation.deleteMany({
      where: { id: { in: createdPestObservationIds } },
    });
  }
  if (createdSoilTestIds.length > 0) {
    await prisma.soilTest.deleteMany({ where: { id: { in: createdSoilTestIds } } });
  }
  for (const filename of uploadedDiskFiles) {
    const filePath = path.join(env.uploadDir, filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
  await prisma.$disconnect();
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('Phase 2B: Registration rejects weak password and mismatched confirmPassword', async () => {
  const weakRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test Farmer',
      email: `weak.${Date.now()}@agrishield.test`,
      password: 'onlyletters',
      confirmPassword: 'onlyletters',
    }),
  });
  assert.equal(weakRes.status, 400);

  const mismatchRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test Farmer',
      email: `mismatch.${Date.now()}@agrishield.test`,
      password: 'FieldPass2026',
      confirmPassword: 'DifferentPass2026',
    }),
  });
  assert.equal(mismatchRes.status, 400);
});

test('Phase 2D: Soil report accepts PDF, JPG, PNG and rejects invalid type or > 5MB with cleanup', async () => {
  const beforeFiles = new Set(
    fs.existsSync(env.uploadDir) ? fs.readdirSync(env.uploadDir) : []
  );

  // 1. Valid PDF + optional micronutrients
  const pdfForm = new FormData();
  pdfForm.append(
    'payload',
    JSON.stringify({
      ...baseSoilPayload,
      zinc: 0.8,
      iron: 4.5,
      sulphur: 12,
      boron: 0.5,
      nutrientUnits: {
        ...baseSoilPayload.nutrientUnits,
        zinc: 'ppm (mg/kg)',
        iron: 'mg/kg',
        sulphur: 'kg/ha',
        boron: 'ppm (mg/kg)',
      },
    })
  );
  pdfForm.append(
    'reportFile',
    new Blob(['%PDF-1.4 sample report'], { type: 'application/pdf' }),
    'soil-card.pdf'
  );
  const pdfRes = await fetch(`${baseUrl}/api/soil-tests`, {
    method: 'POST',
    body: pdfForm,
  });
  assert.equal(pdfRes.status, 201);
  const pdfJson = await pdfRes.json();
  createdSoilTestIds.push(pdfJson.data.id);
  if (pdfJson.data.reportFilePath) uploadedDiskFiles.push(pdfJson.data.reportFilePath);
  assert.equal(pdfJson.data.reportFileName, 'soil-card.pdf');
  assert.equal(pdfJson.data.zinc, 0.8);
  assert.equal(pdfJson.data.boron, 0.5);

  // 2. Valid JPG upload
  const jpgForm = new FormData();
  jpgForm.append('payload', JSON.stringify(baseSoilPayload));
  jpgForm.append(
    'reportFile',
    new Blob([Uint8Array.from([0xff, 0xd8, 0xff, 0xe0])], { type: 'image/jpeg' }),
    'lab-photo.jpg'
  );
  const jpgRes = await fetch(`${baseUrl}/api/soil-tests`, {
    method: 'POST',
    body: jpgForm,
  });
  assert.equal(jpgRes.status, 201);
  const jpgJson = await jpgRes.json();
  createdSoilTestIds.push(jpgJson.data.id);
  if (jpgJson.data.reportFilePath) uploadedDiskFiles.push(jpgJson.data.reportFilePath);
  assert.equal(jpgJson.data.reportMimeType, 'image/jpeg');

  // 3. Valid PNG upload
  const pngForm = new FormData();
  pngForm.append('payload', JSON.stringify(baseSoilPayload));
  pngForm.append(
    'reportFile',
    new Blob([Uint8Array.from([0x89, 0x50, 0x4e, 0x47])], { type: 'image/png' }),
    'lab-scan.png'
  );
  const pngRes = await fetch(`${baseUrl}/api/soil-tests`, {
    method: 'POST',
    body: pngForm,
  });
  assert.equal(pngRes.status, 201);
  const pngJson = await pngRes.json();
  createdSoilTestIds.push(pngJson.data.id);
  if (pngJson.data.reportFilePath) uploadedDiskFiles.push(pngJson.data.reportFilePath);
  assert.equal(pngJson.data.reportMimeType, 'image/png');

  // 4. Invalid file type (.txt) -> 400
  const txtForm = new FormData();
  txtForm.append('payload', JSON.stringify(baseSoilPayload));
  txtForm.append('reportFile', new Blob(['plain text'], { type: 'text/plain' }), 'bad.txt');
  const txtRes = await fetch(`${baseUrl}/api/soil-tests`, {
    method: 'POST',
    body: txtForm,
  });
  assert.equal(txtRes.status, 400);

  // 5. File larger than 5 MB -> 400 LIMIT_FILE_SIZE
  const oversized = new Uint8Array(5 * 1024 * 1024 + 512);
  const bigForm = new FormData();
  bigForm.append('payload', JSON.stringify(baseSoilPayload));
  bigForm.append(
    'reportFile',
    new Blob([oversized], { type: 'application/pdf' }),
    'oversized.pdf'
  );
  const bigRes = await fetch(`${baseUrl}/api/soil-tests`, {
    method: 'POST',
    body: bigForm,
  });
  assert.equal(bigRes.status, 400);
  const bigJson = await bigRes.json();
  assert.match(bigJson.message, /5 MB/i);

  // Confirm failed uploads left zero stray files on disk
  const afterFiles = fs.existsSync(env.uploadDir) ? fs.readdirSync(env.uploadDir) : [];
  const expectedFiles = new Set([...beforeFiles, ...uploadedDiskFiles]);
  for (const file of afterFiles) {
    assert.ok(expectedFiles.has(file), `Unexpected leftover file: ${file}`);
  }
});

test('Phase 2D: Missing required values, wrong units, and missing micronutrient unit return HTTP 400', async () => {
  const missingPhRes = await fetch(`${baseUrl}/api/soil-tests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      electricalConductivity: 0.4,
      organicCarbon: 0.6,
      nitrogen: 220,
      phosphorus: 15,
      potassium: 160,
      nutrientUnits: baseSoilPayload.nutrientUnits,
    }),
  });
  assert.equal(missingPhRes.status, 400);

  const wrongEcUnitRes = await fetch(`${baseUrl}/api/soil-tests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...baseSoilPayload,
      nutrientUnits: {
        ...baseSoilPayload.nutrientUnits,
        electricalConductivity: 'kg/ha',
      },
    }),
  });
  assert.equal(wrongEcUnitRes.status, 400);

  const missingMicroUnitRes = await fetch(`${baseUrl}/api/soil-tests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...baseSoilPayload,
      zinc: 0.6,
    }),
  });
  assert.equal(missingMicroUnitRes.status, 400);
});

test('Phase 2E & Phase 3: Rice + Brown Planthopper (high N warning), Tomato + Fruit Borer, custom crop/pest, and crop pH GENERAL_GUIDANCE check', async () => {
  // High-nitrogen soil test for Rice + BPH + outside Tomato pH test
  const soilRes = await fetch(`${baseUrl}/api/soil-tests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ph: 5.0,
      electricalConductivity: 0.4,
      organicCarbon: 0.6,
      nitrogen: 600,
      phosphorus: 16,
      potassium: 150,
      nutrientUnits: baseSoilPayload.nutrientUnits,
    }),
  });
  assert.equal(soilRes.status, 201);
  const soilJson = await soilRes.json();
  createdSoilTestIds.push(soilJson.data.id);

  // 1. Rice + Brown Planthopper with high N -> triggers high-N sap-feeder warning
  const bphRes = await fetch(`${baseUrl}/api/advisories/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cropId: 'rice',
      growthStage: 'vegetative',
      pestId: 'rice-brown-planthopper',
      symptoms: 'Hopper burn patches with brown insects clustered near lower rice stems.',
      severity: 'moderate',
      soilTestId: soilJson.data.id,
    }),
  });
  assert.equal(bphRes.status, 201);
  const bphJson = await bphRes.json();
  createdAdvisoryIds.push(bphJson.data.id);
  if (bphJson.data.pestObservationId) {
    createdPestObservationIds.push(bphJson.data.pestObservationId);
  }
  assert.equal(bphJson.data.recommendationData.cropPestAssessment.consistency.status, 'MATCHED');
  const bphIpmCard = bphJson.data.recommendationData.pestManagement.find((c) =>
    c.id.startsWith('pest-ipm-actions')
  );
  assert.ok(bphIpmCard);
  assert.ok(
    bphIpmCard.actions.some((a) => /Nitrogen/i.test(a)),
    'Expected high-nitrogen BPH IPM note'
  );

  // 2. Tomato + Fruit Borer with acidic soil pH 5.0 (outside general Tomato 6.0-7.0 band -> GENERAL_GUIDANCE)
  const tfbRes = await fetch(`${baseUrl}/api/advisories/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cropId: 'tomato',
      growthStage: 'fruiting',
      pestId: 'tomato-fruit-borer',
      symptoms: 'Circular entry holes bored into green tomato fruits with frass near calyx.',
      soilTestId: soilJson.data.id,
    }),
  });
  assert.equal(tfbRes.status, 201);
  const tfbJson = await tfbRes.json();
  createdAdvisoryIds.push(tfbJson.data.id);
  if (tfbJson.data.pestObservationId) {
    createdPestObservationIds.push(tfbJson.data.pestObservationId);
  }
  const phCard = tfbJson.data.recommendationData.soilAnalysis.recommendations.find(
    (r) => r.id === 'soil-ph-assessment'
  );
  assert.ok(phCard);
  assert.equal(phCard.evidenceStatus, 'GENERAL_GUIDANCE');

  // 3. Custom crop & pest -> CUSTOM_CROP_OR_PEST & expert local verification card
  const customRes = await fetch(`${baseUrl}/api/advisories/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cropName: 'Sugarcane',
      growthStage: 'seedling',
      pestName: 'Early Shoot Borer',
      symptoms: 'Dead heart shoots dried up during early seedling phase in furrows.',
    }),
  });
  assert.equal(customRes.status, 201);
  const customJson = await customRes.json();
  createdAdvisoryIds.push(customJson.data.id);
  if (customJson.data.pestObservationId) {
    createdPestObservationIds.push(customJson.data.pestObservationId);
  }
  assert.equal(
    customJson.data.recommendationData.cropPestAssessment.consistency.status,
    'CUSTOM_CROP_OR_PEST'
  );
  const customPestCard = customJson.data.recommendationData.pestManagement.find(
    (item) => item.id === 'pest-expert-verification-needed'
  );
  assert.ok(customPestCard);
  assert.equal(customPestCard.evidenceStatus, 'NEEDS_LOCAL_VERIFICATION');
});
