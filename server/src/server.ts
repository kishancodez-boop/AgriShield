import { env, getSafeEnvDiagnostics } from './config/env';
import app from './app';

const startServer = (): void => {
  const diagnostics = getSafeEnvDiagnostics();
  console.log(
    `[AgriShield] Env status: fileLoaded=${diagnostics.envFileLoaded} path=${diagnostics.envFilePath} AI_PROVIDER=${diagnostics.aiProviderPresent} AI_API_KEY=${diagnostics.aiApiKeyPresent} AI_MODEL=${diagnostics.aiModelPresent}`
  );
  app.listen(env.port, env.host, () => {
    console.log(
      `AgriShield API server listening on http://${env.host}:${env.port}`
    );
  });
};

startServer();
