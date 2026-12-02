import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure env loads server/.env
process.chdir(path.resolve(__dirname, '..'));
const { default: app } = require('../dist/app.js');
const { prisma } = require('../dist/config/prisma.js');

const MANDATORY_FALLBACK =
  'No verified pesticide label recommendation is available in this advisory. Consult your local KVK or agricultural department before selecting a pesticide.';

let server;
let baseUrl;

const createdAdvisoryIds = [];
const createdPestObservationIds = [];
const createdSoilTestIds = [];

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
    await prisma.advisory.deleteMany({
      where: { id: { in: createdAdvisoryIds } },
    });
  }
  if (createdPestObservationIds.length > 0) {
    await prisma.pestObservation.deleteMany({
      where: { id: { in: createdPestObservationIds } },
    });
  }
  if (createdSoilTestIds.length > 0) {
    await prisma.soilTest.deleteMany({
      where: { id: { in: createdSoilTestIds } },
    });
  }
  await prisma.$disconnect();
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('1. Existing Soil-Test workflow + 4. Soil values with different units (mS/cm, g/kg, kg/ha vs ppm/mg/100g/%)', async () => {
  // Soil Test A: exact SI metric equivalents EC=1.5 mS/cm, OC=4 g/kg (=0.4% Low), N=210 kg/ha (Low), Zn=0.4 ppm
  const soilARes = await fetch(`${baseUrl}/api/soil-tests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ph: 5.2,
      electricalConductivity: 1.5,
      organicCarbon: 4,
      nitrogen: 210,
      phosphorus: 18,
      potassium: 160,
      zinc: 0.4,
      nutrientUnits: {
        ph: 'pH scale (0–14)',
        electricalConductivity: 'mS/cm',
        organicCarbon: 'g/kg',
        nitrogen: 'kg/ha',
        phosphorus: 'kg/ha',
        potassium: 'kg/ha',
        zinc: 'ppm (mg/kg)',
      },
    }),
  });
  assert.equal(soilARes.status, 201);
  const soilAJson = await soilARes.json();
  assert.equal(soilAJson.success, true);
  createdSoilTestIds.push(soilAJson.data.id);

  const fetchSoilARes = await fetch(`${baseUrl}/api/soil-tests/${soilAJson.data.id}`);
  assert.equal(fetchSoilARes.status, 200);

  // Advisory with Soil Test A on Rice
  const advARes = await fetch(`${baseUrl}/api/advisories/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cropId: 'rice',
      growthStage: 'vegetative',
      pestId: 'rice-yellow-stem-borer',
      symptoms: 'Central shoots drying up as dead hearts with small frass near lower stem.',
      severity: 'moderate',
      soilTestId: soilAJson.data.id,
    }),
  });
  assert.equal(advARes.status, 201);
  const advA = await advARes.json();
  createdAdvisoryIds.push(advA.data.id);
  if (advA.data.pestObservationId) {
    createdPestObservationIds.push(advA.data.pestObservationId);
  }

  const soilSection = advA.data.recommendationData.soilAnalysis;
  assert.equal(soilSection.hasSoilTest, true);
  const ecSummary = soilSection.measuredSummary.find((m) => m.parameter.includes('Conductivity'));
  assert.match(ecSummary.interpretation, /1\.5 dS\/m/i);
  const ocSummary = soilSection.measuredSummary.find((m) => m.parameter.includes('Organic Carbon'));
  assert.match(ocSummary.interpretation, /Low Organic Carbon/i);
  const znSummary = soilSection.measuredSummary.find((m) => m.parameter.includes('Zinc'));
  assert.equal(znSummary.evidenceStatus, 'NEEDS_LOCAL_VERIFICATION');

  // Soil Test B: N, P, K reported in non-kg/ha units -> must NOT convert using assumed bulk density
  const soilBRes = await fetch(`${baseUrl}/api/soil-tests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ph: 6.7,
      electricalConductivity: 0.4,
      organicCarbon: 0.65,
      nitrogen: 120,
      phosphorus: 14,
      potassium: 0.05,
      nutrientUnits: {
        ph: 'pH scale (0–14)',
        electricalConductivity: 'dS/m',
        organicCarbon: '%',
        nitrogen: 'ppm (mg/kg)',
        phosphorus: 'mg/100g',
        potassium: '%',
      },
    }),
  });
  assert.equal(soilBRes.status, 201);
  const soilBJson = await soilBRes.json();
  createdSoilTestIds.push(soilBJson.data.id);

  const advBRes = await fetch(`${baseUrl}/api/advisories/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cropId: 'tomato',
      growthStage: 'flowering',
      pestId: 'tomato-fruit-borer',
      symptoms: 'Circular entry holes observed on young green tomato fruits with frass.',
      soilTestId: soilBJson.data.id,
    }),
  });
  assert.equal(advBRes.status, 201);
  const advB = await advBRes.json();
  createdAdvisoryIds.push(advB.data.id);
  if (advB.data.pestObservationId) {
    createdPestObservationIds.push(advB.data.pestObservationId);
  }

  const nSummaryB = advB.data.recommendationData.soilAnalysis.measuredSummary.find((m) =>
    m.parameter.includes('Nitrogen')
  );
  assert.equal(nSummaryB.evidenceStatus, 'NEEDS_LOCAL_VERIFICATION');
  assert.match(nSummaryB.interpretation, /cannot compare against kg\/ha/i);
});

test('2. Missing crop returns HTTP 400 validation error', async () => {
  const res = await fetch(`${baseUrl}/api/advisories/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      growthStage: 'vegetative',
      symptoms: 'Yellowing leaves with small brown spots on lower canopy.',
    }),
  });
  assert.equal(res.status, 400);
  const json = await res.json();
  assert.equal(json.success, false);
});

test('3. Invalid soil-test ID returns HTTP 404', async () => {
  const res = await fetch(`${baseUrl}/api/advisories/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cropId: 'rice',
      growthStage: 'seedling',
      symptoms: 'Dead heart tillers spotted along edge of flooded rice plot.',
      soilTestId: 'nonexistent-soil-test-id-99999',
    }),
  });
  assert.equal(res.status, 404);
  const json = await res.json();
  assert.equal(json.success, false);
});

test('5. Missing optional soil-test data & 8. Missing pesticide label evidence & 9/10. Persistence + Retrieval by ID', async () => {
  const res = await fetch(`${baseUrl}/api/advisories/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cropId: 'maize',
      growthStage: 'vegetative',
      pestId: 'maize-fall-armyworm',
      symptoms: 'Ragged shot-holes on emerging whorl leaves with moist sawdust frass inside.',
      severity: 'low',
    }),
  });
  assert.equal(res.status, 201);
  const created = await res.json();
  assert.equal(created.success, true);
  assert.ok(created.data.id);
  createdAdvisoryIds.push(created.data.id);
  if (created.data.pestObservationId) {
    createdPestObservationIds.push(created.data.pestObservationId);
  }

  const payload = created.data.recommendationData;
  assert.equal(payload.soilAnalysis.hasSoilTest, false);
  assert.equal(payload.cropPestAssessment.consistency.status, 'MATCHED');
  assert.ok(payload.organicRecommendations.soilFertilityPractices.length >= 3);
  assert.ok(payload.organicRecommendations.nonChemicalPestPractices.length >= 2);
  assert.match(payload.organicRecommendations.distinctionNote, /NOT pesticides/i);

  // 8. Missing pesticide label evidence -> mandatory fallback wording
  assert.equal(payload.pesticideGuidance.verifiedLabelAvailable, false);
  assert.equal(payload.pesticideGuidance.mandatoryFallbackMessage, MANDATORY_FALLBACK);

  // 9 & 10. Retrieve persisted advisory by ID and list endpoint
  const getByIdRes = await fetch(`${baseUrl}/api/advisories/${created.data.id}`);
  assert.equal(getByIdRes.status, 200);
  const retrieved = await getByIdRes.json();
  assert.equal(retrieved.data.id, created.data.id);
  assert.equal(retrieved.data.recommendationType, 'IPM_SOIL_CROP_ADVISORY');

  const listRes = await fetch(`${baseUrl}/api/advisories`);
  assert.equal(listRes.status, 200);
  const listJson = await listRes.json();
  assert.ok(listJson.data.some((item) => item.id === created.data.id));
});

test('6. Unknown pest triggers expert local verification guidance without guessing pest ID', async () => {
  const res = await fetch(`${baseUrl}/api/advisories/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cropId: 'groundnut',
      growthStage: 'vegetative',
      pestId: '__unidentified__',
      symptoms: 'Unusual leaf stippling and stunted crown shoots along eastern edge.',
    }),
  });
  assert.equal(res.status, 201);
  const json = await res.json();
  createdAdvisoryIds.push(json.data.id);
  if (json.data.pestObservationId) {
    createdPestObservationIds.push(json.data.pestObservationId);
  }

  const assessment = json.data.recommendationData.cropPestAssessment;
  assert.equal(assessment.consistency.status, 'UNKNOWN_PEST');
  const expertCard = json.data.recommendationData.pestManagement.find(
    (item) => item.id === 'pest-expert-verification-needed'
  );
  assert.ok(expertCard);
  assert.equal(expertCard.evidenceStatus, 'NEEDS_LOCAL_VERIFICATION');
});

test('7. Inconsistent crop-pest selection (Tomato + Rice Yellow Stem Borer) flags mismatch clearly', async () => {
  const res = await fetch(`${baseUrl}/api/advisories/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cropId: 'tomato',
      growthStage: 'fruiting',
      pestId: 'rice-yellow-stem-borer',
      symptoms: 'Damage seen on tomato fruit clusters and stems in raised beds.',
    }),
  });
  assert.equal(res.status, 201);
  const json = await res.json();
  createdAdvisoryIds.push(json.data.id);
  if (json.data.pestObservationId) {
    createdPestObservationIds.push(json.data.pestObservationId);
  }

  const assessment = json.data.recommendationData.cropPestAssessment;
  assert.equal(assessment.consistency.isConsistent, false);
  assert.equal(assessment.consistency.status, 'CROP_PEST_MISMATCH');
  assert.equal(assessment.consistency.expectedCropForPest, 'Rice (Paddy)');
});
