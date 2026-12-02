import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

process.chdir(path.resolve(__dirname, '..'));
const { default: app } = require('../dist/app.js');
const { prisma } = require('../dist/config/prisma.js');
const jwt = require('jsonwebtoken');

let server;
let baseUrl;

const createdFarmerIds = [];
const createdSoilTestIds = [];
const createdAdvisoryIds = [];
const createdPestObservationIds = [];

const uniqueSuffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
const farmerAEmail = `farmer.a.${uniqueSuffix}@agrishield.test`;
const farmerBEmail = `farmer.b.${uniqueSuffix}@agrishield.test`;
const farmerPassword = 'FieldPass2026';

let farmerAId;
let farmerAToken;
let farmerBId;
let farmerBToken;

let farmerASoilTestId;
let farmerAAdvisoryId;
let guestSoilTestId;
let guestAdvisoryId;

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
  if (createdFarmerIds.length > 0) {
    await prisma.farmer.deleteMany({
      where: { id: { in: createdFarmerIds } },
    });
  }
  await prisma.$disconnect();
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('1. Register a new farmer (hashes password, omits passwordHash, returns JWT)', async () => {
  const res = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Ramesh Kumar',
      email: farmerAEmail,
      password: farmerPassword,
      confirmPassword: farmerPassword,
      phone: '9876543210',
      location: 'Mandya, Karnataka',
    }),
  });

  assert.equal(res.status, 201);
  const json = await res.json();
  assert.equal(json.success, true);
  assert.ok(json.data.token);
  assert.equal(json.data.farmer.email, farmerAEmail.toLowerCase());
  assert.equal('passwordHash' in json.data.farmer, false);

  farmerAId = json.data.farmer.id;
  farmerAToken = json.data.token;
  createdFarmerIds.push(farmerAId);

  const dbFarmer = await prisma.farmer.findUnique({ where: { id: farmerAId } });
  assert.ok(dbFarmer);
  assert.notEqual(dbFarmer.passwordHash, farmerPassword);
  assert.match(dbFarmer.passwordHash, /^\$2[aby]\$/);
});

test('2. Duplicate email registration returns HTTP 409', async () => {
  const res = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Duplicate User',
      email: farmerAEmail.toUpperCase(),
      password: farmerPassword,
      confirmPassword: farmerPassword,
    }),
  });

  assert.equal(res.status, 409);
  const json = await res.json();
  assert.equal(json.success, false);
});

test('3. Log in with valid credentials & 4. Reject incorrect password', async () => {
  const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: farmerAEmail,
      password: 'WrongPassword123',
    }),
  });
  assert.equal(badLogin.status, 401);

  const goodLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: farmerAEmail,
      password: farmerPassword,
    }),
  });
  assert.equal(goodLogin.status, 200);
  const json = await goodLogin.json();
  assert.equal(json.success, true);
  assert.ok(json.data.token);
  assert.equal('passwordHash' in json.data.farmer, false);
  farmerAToken = json.data.token;
});

test('5 & 6 & 7 & 8. Dashboard reflects database counts; farmer creates & retrieves own soil test & advisory', async () => {
  // Initial empty dashboard for Farmer A
  const emptyDashRes = await fetch(`${baseUrl}/api/dashboard`, {
    headers: { Authorization: `Bearer ${farmerAToken}` },
  });
  assert.equal(emptyDashRes.status, 200);
  const emptyDash = await emptyDashRes.json();
  assert.equal(emptyDash.data.farmer.id, farmerAId);
  assert.equal(emptyDash.data.stats.totalSoilTests, 0);
  assert.equal(emptyDash.data.stats.totalAdvisories, 0);
  assert.equal(emptyDash.data.stats.lastActivityAt, null);

  // Create Soil Test as Farmer A
  const soilRes = await fetch(`${baseUrl}/api/soil-tests`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${farmerAToken}`,
    },
    body: JSON.stringify({
      ph: 6.4,
      electricalConductivity: 0.42,
      organicCarbon: 0.62,
      nitrogen: 290,
      phosphorus: 19,
      potassium: 195,
      nutrientUnits: {
        ph: 'pH scale (0–14)',
        electricalConductivity: 'dS/m',
        organicCarbon: '%',
        nitrogen: 'kg/ha',
        phosphorus: 'kg/ha',
        potassium: 'kg/ha',
      },
    }),
  });
  assert.equal(soilRes.status, 201);
  const soilJson = await soilRes.json();
  assert.equal(soilJson.data.farmerId, farmerAId);
  farmerASoilTestId = soilJson.data.id;
  createdSoilTestIds.push(farmerASoilTestId);

  // Generate Advisory as Farmer A with linked Soil Test
  const advRes = await fetch(`${baseUrl}/api/advisories/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${farmerAToken}`,
    },
    body: JSON.stringify({
      cropId: 'rice',
      growthStage: 'vegetative',
      pestId: 'rice-yellow-stem-borer',
      symptoms: 'Central shoots turning brown with dead hearts across rice plot.',
      severity: 'low',
      soilTestId: farmerASoilTestId,
    }),
  });
  assert.equal(advRes.status, 201);
  const advJson = await advRes.json();
  assert.equal(advJson.data.farmerId, farmerAId);
  farmerAAdvisoryId = advJson.data.id;
  createdAdvisoryIds.push(farmerAAdvisoryId);
  if (advJson.data.pestObservationId) {
    createdPestObservationIds.push(advJson.data.pestObservationId);
  }

  // Dashboard counts updated cleanly from DB
  const dashRes = await fetch(`${baseUrl}/api/dashboard`, {
    headers: { Authorization: `Bearer ${farmerAToken}` },
  });
  assert.equal(dashRes.status, 200);
  const dash = await dashRes.json();
  assert.equal(dash.data.stats.totalSoilTests, 1);
  assert.equal(dash.data.stats.totalAdvisories, 1);
  assert.ok(dash.data.stats.lastActivityAt);
  assert.equal(dash.data.recentSoilTests[0].id, farmerASoilTestId);
  assert.equal(dash.data.recentSoilTests[0].cropName, 'Rice (Paddy)');
  assert.equal(dash.data.recentAdvisories[0].id, farmerAAdvisoryId);

  // Farmer A can retrieve their own soil test & advisory
  const ownSoil = await fetch(`${baseUrl}/api/soil-tests/${farmerASoilTestId}`, {
    headers: { Authorization: `Bearer ${farmerAToken}` },
  });
  assert.equal(ownSoil.status, 200);

  const ownAdv = await fetch(`${baseUrl}/api/advisories/${farmerAAdvisoryId}`, {
    headers: { Authorization: `Bearer ${farmerAToken}` },
  });
  assert.equal(ownAdv.status, 200);
});

test('9. Cross-farmer ownership enforcement prevents Farmer B from reading or attaching Farmer A records', async () => {
  const regBRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Suresh Gowda',
      email: farmerBEmail,
      password: farmerPassword,
      confirmPassword: farmerPassword,
    }),
  });
  assert.equal(regBRes.status, 201);
  const regBJson = await regBRes.json();
  farmerBId = regBJson.data.farmer.id;
  farmerBToken = regBJson.data.token;
  createdFarmerIds.push(farmerBId);

  // Farmer B cannot read Farmer A's advisory
  const stealAdvRes = await fetch(`${baseUrl}/api/advisories/${farmerAAdvisoryId}`, {
    headers: { Authorization: `Bearer ${farmerBToken}` },
  });
  assert.equal(stealAdvRes.status, 403);

  // Farmer B cannot read Farmer A's soil test
  const stealSoilRes = await fetch(`${baseUrl}/api/soil-tests/${farmerASoilTestId}`, {
    headers: { Authorization: `Bearer ${farmerBToken}` },
  });
  assert.equal(stealSoilRes.status, 403);

  // Farmer B cannot attach Farmer A's soilTestId when generating advisory
  const stealAttachRes = await fetch(`${baseUrl}/api/advisories/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${farmerBToken}`,
    },
    body: JSON.stringify({
      cropId: 'tomato',
      growthStage: 'flowering',
      symptoms: 'Circular holes observed on green fruits in raised tomato bed.',
      soilTestId: farmerASoilTestId,
    }),
  });
  assert.equal(stealAttachRes.status, 403);

  // Farmer B dashboard shows 0 soil tests and 0 advisories
  const dashBRes = await fetch(`${baseUrl}/api/dashboard`, {
    headers: { Authorization: `Bearer ${farmerBToken}` },
  });
  assert.equal(dashBRes.status, 200);
  const dashB = await dashBRes.json();
  assert.equal(dashB.data.stats.totalSoilTests, 0);
  assert.equal(dashB.data.stats.totalAdvisories, 0);
});

test('10. Logged-out / invalid / expired token cannot access protected routes or private farmer records', async () => {
  const unauthMe = await fetch(`${baseUrl}/api/auth/me`);
  assert.equal(unauthMe.status, 401);

  const unauthDash = await fetch(`${baseUrl}/api/dashboard`);
  assert.equal(unauthDash.status, 401);

  const unauthPrivateAdv = await fetch(`${baseUrl}/api/advisories/${farmerAAdvisoryId}`);
  assert.equal(unauthPrivateAdv.status, 401);

  const unauthPrivateSoil = await fetch(`${baseUrl}/api/soil-tests/${farmerASoilTestId}`);
  assert.equal(unauthPrivateSoil.status, 401);

  const invalidTokenDash = await fetch(`${baseUrl}/api/dashboard`, {
    headers: { Authorization: 'Bearer invalid.jwt.token' },
  });
  assert.equal(invalidTokenDash.status, 401);

  const expiredToken = jwt.sign(
    { sub: farmerAId, email: farmerAEmail },
    process.env.JWT_SECRET,
    { expiresIn: -10 }
  );
  const expiredRes = await fetch(`${baseUrl}/api/dashboard`, {
    headers: { Authorization: `Bearer ${expiredToken}` },
  });
  assert.equal(expiredRes.status, 401);
});

test('11 & 12. Guest workflow remains intact and guest records are not auto-assigned to farmers', async () => {
  const guestSoilRes = await fetch(`${baseUrl}/api/soil-tests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ph: 6.8,
      electricalConductivity: 0.35,
      organicCarbon: 0.72,
      nitrogen: 310,
      phosphorus: 20,
      potassium: 210,
      nutrientUnits: {
        ph: 'pH scale (0–14)',
        electricalConductivity: 'dS/m',
        organicCarbon: '%',
        nitrogen: 'kg/ha',
        phosphorus: 'kg/ha',
        potassium: 'kg/ha',
      },
    }),
  });
  assert.equal(guestSoilRes.status, 201);
  const guestSoil = await guestSoilRes.json();
  assert.equal(guestSoil.data.farmerId, null);
  guestSoilTestId = guestSoil.data.id;
  createdSoilTestIds.push(guestSoilTestId);

  const guestAdvRes = await fetch(`${baseUrl}/api/advisories/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      cropId: 'maize',
      growthStage: 'vegetative',
      pestId: 'maize-fall-armyworm',
      symptoms: 'Ragged shot holes inside central maize leaf whorl with moist frass.',
      soilTestId: guestSoilTestId,
    }),
  });
  assert.equal(guestAdvRes.status, 201);
  const guestAdv = await guestAdvRes.json();
  assert.equal(guestAdv.data.farmerId, null);
  guestAdvisoryId = guestAdv.data.id;
  createdAdvisoryIds.push(guestAdvisoryId);
  if (guestAdv.data.pestObservationId) {
    createdPestObservationIds.push(guestAdv.data.pestObservationId);
  }

  // Guest can retrieve their own guest records
  const getGuestAdv = await fetch(`${baseUrl}/api/advisories/${guestAdvisoryId}`);
  assert.equal(getGuestAdv.status, 200);

  // Guest listing must never expose Farmer A's private records
  const guestListRes = await fetch(`${baseUrl}/api/advisories`);
  assert.equal(guestListRes.status, 200);
  const guestList = await guestListRes.json();
  assert.equal(
    guestList.data.some((item) => item.id === farmerAAdvisoryId),
    false
  );
  assert.equal(
    guestList.data.some((item) => item.id === guestAdvisoryId),
    true
  );
});
