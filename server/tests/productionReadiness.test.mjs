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
const { isJwtSecretValid } = require('../dist/config/env.js');
const {
  createSoilReportStorage,
} = require('../dist/services/storage/reportStorage.service.js');
const { prisma } = require('../dist/config/prisma.js');

const createdSoilTestIds = [];

const startTestServer = async (appInstance) => {
  let srv;
  let url;
  await new Promise((resolve) => {
    srv = http.createServer(appInstance);
    srv.listen(0, '127.0.0.1', () => {
      url = `http://127.0.0.1:${srv.address().port}`;
      resolve();
    });
  });
  return {
    url,
    close: () => new Promise((resolve) => srv.close(resolve)),
  };
};

let prodCorsServer;
let devCorsServer;
let rateLimitServer;
let cloudOkServer;
let cloudFailServer;
let prodNoCloudServer;

before(async () => {
  prodCorsServer = await startTestServer(
    createApp({
      isProduction: true,
      clientOrigin: 'https://agrishield.vercel.app',
    })
  );

  devCorsServer = await startTestServer(
    createApp({
      isProduction: false,
      clientOrigin: 'http://localhost:5173',
    })
  );

  rateLimitServer = await startTestServer(
    createApp({
      authRateLimitMax: 2,
      imageAnalysisRateLimitMax: 2,
      visionAnalyzeFn: async () => ({ unexpected: true }),
    })
  );

  cloudOkServer = await startTestServer(
    createApp({
      reportStorage: createSoilReportStorage({
        isProduction: true,
        cloudinaryEnabled: true,
        cloudinaryUploader: async () =>
          'https://res.cloudinary.com/demo/raw/upload/v1/agrishield/soil-reports/report.pdf',
      }),
    })
  );

  cloudFailServer = await startTestServer(
    createApp({
      reportStorage: createSoilReportStorage({
        isProduction: true,
        cloudinaryEnabled: true,
        cloudinaryUploader: async () => {
          throw new Error('Simulated Cloudinary outage');
        },
      }),
    })
  );

  prodNoCloudServer = await startTestServer(
    createApp({
      reportStorage: createSoilReportStorage({
        isProduction: true,
        cloudinaryEnabled: false,
      }),
    })
  );
});

after(async () => {
  if (createdSoilTestIds.length > 0) {
    await prisma.soilTest.deleteMany({
      where: { id: { in: createdSoilTestIds } },
    });
  }
  await prisma.$disconnect();
  await Promise.all(
    [
      prodCorsServer,
      devCorsServer,
      rateLimitServer,
      cloudOkServer,
      cloudFailServer,
      prodNoCloudServer,
    ]
      .filter(Boolean)
      .map((s) => s.close())
  );
});

test('Production CORS restricts origins to CLIENT_ORIGIN while dev CORS preserves LAN testing', async () => {
  const allowedRes = await fetch(`${prodCorsServer.url}/api/health`, {
    headers: { Origin: 'https://agrishield.vercel.app' },
  });
  assert.equal(allowedRes.status, 200);
  assert.equal(
    allowedRes.headers.get('access-control-allow-origin'),
    'https://agrishield.vercel.app'
  );
  assert.equal(allowedRes.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(allowedRes.headers.get('x-powered-by'), null);

  const blockedLanRes = await fetch(`${prodCorsServer.url}/api/health`, {
    headers: { Origin: 'http://192.168.1.42:5173' },
  });
  assert.equal(blockedLanRes.headers.get('access-control-allow-origin'), null);

  const blockedEvilRes = await fetch(`${prodCorsServer.url}/api/health`, {
    headers: { Origin: 'https://untrusted.example.com' },
  });
  assert.equal(blockedEvilRes.headers.get('access-control-allow-origin'), null);

  const devLanRes = await fetch(`${devCorsServer.url}/api/health`, {
    headers: { Origin: 'http://192.168.1.42:5173' },
  });
  assert.equal(
    devLanRes.headers.get('access-control-allow-origin'),
    'http://192.168.1.42:5173'
  );
});

test('Production rejects weak or placeholder JWT secrets', () => {
  assert.equal(
    isJwtSecretValid('replace-with-a-strong-random-secret-key-at-least-32-chars', true),
    false
  );
  assert.equal(isJwtSecretValid('too-short-secret-20ch', true), false);
  assert.equal(
    isJwtSecretValid('a8f5e2c91b40d77a3f1e9c2840b5d6e7f8a9b0c1d2e3f4a5', true),
    true
  );
});

test('Rate limiters protect auth and image-analysis endpoints with HTTP 429', async () => {
  for (let i = 0; i < 2; i += 1) {
    const r = await fetch(`${rateLimitServer.url}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-valid', password: '' }),
    });
    assert.equal(r.status, 400);
  }
  const blockedAuth = await fetch(`${rateLimitServer.url}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'not-valid', password: '' }),
  });
  assert.equal(blockedAuth.status, 429);

  for (let i = 0; i < 2; i += 1) {
    const r = await fetch(`${rateLimitServer.url}/api/image-analysis/analyze`, {
      method: 'POST',
    });
    assert.equal(r.status, 400);
  }
  const blockedImage = await fetch(
    `${rateLimitServer.url}/api/image-analysis/analyze`,
    { method: 'POST' }
  );
  assert.equal(blockedImage.status, 429);
});

test('Soil report persistent cloud storage saves reference, fails cleanly on outage, and blocks prod without Cloudinary', async () => {
  const samplePayload = JSON.stringify({
    ph: 6.7,
    electricalConductivity: 0.4,
    organicCarbon: 0.7,
    nitrogen: 290,
    phosphorus: 22,
    potassium: 185,
    nutrientUnits: {
      ph: 'pH scale (0–14)',
      electricalConductivity: 'dS/m',
      organicCarbon: '%',
      nitrogen: 'kg/ha',
      phosphorus: 'kg/ha',
      potassium: 'kg/ha',
    },
  });

  const makeForm = () => {
    const form = new FormData();
    form.append('payload', samplePayload);
    form.append(
      'reportFile',
      new Blob(['%PDF-1.4 sample'], { type: 'application/pdf' }),
      'cloud-report.pdf'
    );
    return form;
  };

  const okRes = await fetch(`${cloudOkServer.url}/api/soil-tests`, {
    method: 'POST',
    body: makeForm(),
  });
  assert.equal(okRes.status, 201);
  const okJson = await okRes.json();
  createdSoilTestIds.push(okJson.data.id);
  assert.equal(
    okJson.data.reportFilePath,
    'https://res.cloudinary.com/demo/raw/upload/v1/agrishield/soil-reports/report.pdf'
  );

  const failRes = await fetch(`${cloudFailServer.url}/api/soil-tests`, {
    method: 'POST',
    body: makeForm(),
  });
  assert.equal(failRes.status, 502);

  const missingCloudRes = await fetch(`${prodNoCloudServer.url}/api/soil-tests`, {
    method: 'POST',
    body: makeForm(),
  });
  assert.equal(missingCloudRes.status, 503);
});

test('Frontend Vercel SPA config and production API_BASE_URL guard exist', () => {
  const vercelCfg = JSON.parse(
    fs.readFileSync(path.resolve(__dirname, '../../client/vercel.json'), 'utf8')
  );
  assert.equal(vercelCfg.rewrites[0].destination, '/index.html');

  const apiConfigSrc = fs.readFileSync(
    path.resolve(__dirname, '../../client/src/services/apiConfig.ts'),
    'utf8'
  );
  assert.match(apiConfigSrc, /import\.meta\.env\.PROD/);
  assert.match(apiConfigSrc, /VITE_API_BASE_URL is not configured/);
});
