import { getProviderConfig, isConfigured, isOllamaUnreachableInProd, probeProvider } from './_personality.js';

export default async function handler(req, res) {
  const { provider, model } = getProviderConfig();
  const configured = isConfigured();
  const unreachableLocalOllama = isOllamaUnreachableInProd();
  const probe = configured && !unreachableLocalOllama ? await probeProvider() : { ok: false, status: null };
  const providerOk = configured && !unreachableLocalOllama && probe.ok;
  const demoMode = !providerOk;
  const providerStatus = !configured
    ? 'not_configured'
    : unreachableLocalOllama
      ? 'local_only_in_production'
      : probe.ok
        ? 'ok'
        : probe.status
          ? 'auth_failed_or_unavailable'
          : 'unreachable';
  res.status(200).json({
    ok: true,
    name: 'genZPT',
    mascot: 'Zippy',
    configured,
    demoMode,
    providerStatus,
    provider: providerOk ? provider : 'demo',
    model: providerOk ? model : 'demo-zippy-v1',
    message: providerOk
      ? 'Zippy is online and ready to yap.'
      : demoMode && configured
        ? 'Provider is configured but not responding as expected — running in demo mode. Check AI_PROVIDER / AI_MODEL / AI_BASE_URL / AI_API_KEY.'
        : 'Running in demo mode. Add AI_API_KEY to enable real AI responses.',
  });
}
