import { getProviderConfig, isConfigured } from './_personality.js';

export default function handler(req, res) {
  const { provider, model } = getProviderConfig();
  const configured = isConfigured();
  res.status(200).json({
    ok: true,
    name: 'genZPT',
    mascot: 'Zippy',
    configured,
    demoMode: !configured,
    provider: configured ? provider : 'demo',
    model: configured ? model : 'demo-zippy-v1',
    message: configured
      ? 'Zippy is online and ready to yap.'
      : 'Running in demo mode. Add AI_API_KEY to enable real AI responses.',
  });
}
