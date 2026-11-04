// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Matt Geiger
// Application code licensed under AGPL-3.0-or-later; see LICENSE.
// William Temple House branding is not covered; see TRADEMARKS.md.
// FEED-derived metadata curated for LOTTO; see docs/AI_MODEL_CATALOG_REFRESH_2.1.0.md.

export const DEFAULT_MODEL_ID = 'gemini-3.5-flash-lite';

export type ModelLifecycleStatus =
  | 'active'
  | 'legacy'
  | 'preview'
  | 'deprecated'
  | 'retired';

export type ModelCostTier = 'economy' | 'standard' | 'frontier';

export type SamplingSupport =
  | 'supported'
  | 'temperature-or-top-p'
  | 'unsupported';

export type ReasoningControl =
  | { kind: 'none' }
  | { kind: 'effort'; values: readonly string[]; leastCost: string }
  | { kind: 'thinking-level'; values: readonly string[]; leastCost: string }
  | { kind: 'extended'; leastCost: 'off' }
  | { kind: 'adaptive'; values: readonly string[]; leastCost: string; translationMode: 'disabled' | 'between_tools' | 'adaptive' };

export type PrefillSupport = 'allowed' | 'rejected';

export interface ModelPricing {
  input: number;
  output: number;
  verifiedAt: string;
  changesOn?: string;
  referenceNote?: string;
}

export interface ModelLifecycle {
  status: ModelLifecycleStatus;
  offered?: boolean;
  shutdownDate?: string;
  transitionDate?: string;
  replacement?: string;
  note?: string;
}

export interface ModelCapabilities {
  sampling: SamplingSupport;
  maxTokensField: 'max_tokens' | 'max_completion_tokens';
  reasoning: ReasoningControl;
  prefill: PrefillSupport;
  fixedTemperature?: number;
  nonStreamingOutputCeiling?: number;
}

export interface CatalogueEntry {
  id: string;
  displayName: string;
  provider: 'OpenAI' | 'Anthropic' | 'Google';
  pricing: ModelPricing;
  contextWindow: number;
  maxOutputTokens: number;
  lifecycle: ModelLifecycle;
  costTier: ModelCostTier;
  capabilities: ModelCapabilities;
}


export const SERVICE_ENDPOINTS = {
  OpenAI: 'https://api.openai.com/v1',
  Anthropic: 'https://api.anthropic.com/v1',
  Google: 'https://generativelanguage.googleapis.com',
} as const;

const openAiModel = (id: string, input: number, output: number, allowsNone: boolean, offered = true): CatalogueEntry => ({
  id, displayName: id, provider: 'OpenAI',
  pricing: { input, output, verifiedAt: '2026-11-04' },
  contextWindow: 1050000, maxOutputTokens: 128000,
  lifecycle: { status: 'active', offered, ...(!offered ? { replacement: 'gpt-6.1-sol' } : {}) },
  costTier: output >= 20 ? 'frontier' : input < 1 ? 'economy' : 'standard',
  capabilities: {
    sampling: allowsNone ? 'supported' : 'unsupported', maxTokensField: 'max_completion_tokens', prefill: 'allowed',
    reasoning: { kind: 'effort', values: [...(allowsNone ? ['none'] : []), 'low', 'medium', 'high', 'xhigh', 'max'], leastCost: allowsNone ? 'none' : 'low' },
  },
});
const claude55 = (id: string, input: number, output: number, translationMode: 'between_tools' | 'adaptive'): CatalogueEntry => ({
  id, displayName: id.replace(/-5-5$/, '-5.5'), provider: 'Anthropic',
  pricing: { input, output, verifiedAt: '2026-11-04', ...(id === 'claude-haiku-5-5' ? {
    referenceNote: 'Base rates apply to prompts up to 100,000 tokens. Larger prompts cost $0.50 input / $2.50 output per million tokens. Check provider billing for cache and tier adjustments.',
  } : {}) },
  contextWindow: 1000000, maxOutputTokens: 128000,
  lifecycle: { status: 'active' }, costTier: output >= 20 ? 'frontier' : input < 1 ? 'economy' : 'standard',
  capabilities: { sampling: 'unsupported', maxTokensField: 'max_tokens', prefill: 'rejected', nonStreamingOutputCeiling: 20480,
    reasoning: { kind: 'adaptive', values: ['low', 'medium', 'high', 'xhigh', 'max'], leastCost: 'low', translationMode } },
});

// Exact preset order; unlisted entries are compatibility profiles only.
const CATALOGUE_BASE: readonly CatalogueEntry[] = [
  openAiModel('gpt-6-luna', 0.1, 0.5, true),
  openAiModel('gpt-6.1-terra', 1, 5, true),
  openAiModel('gpt-6.1-sol', 2, 10, false),
  claude55('claude-sonnet-5-5', 2, 10, 'between_tools'),
  claude55('claude-opus-5-5', 4, 20, 'adaptive'),
  openAiModel('gpt-6-astra', 10, 50, false),
  openAiModel('gpt-6-sol', 2, 10, true, false),

  {
    id: 'claude-sonnet-5',
    displayName: 'claude-sonnet-5',
    provider: 'Anthropic',
    pricing: { input: 2.0, output: 10.0, verifiedAt: '2026-09-12' },
    contextWindow: 1000000,
    maxOutputTokens: 128000,
    lifecycle: {
      status: 'active', offered: false, replacement: 'claude-sonnet-5-5',
    },
    costTier: 'standard',
    capabilities: {
      sampling: 'unsupported',
      maxTokensField: 'max_tokens',
      reasoning: {
        kind: 'adaptive',
        values: ['low', 'medium', 'high', 'xhigh', 'max'],
        leastCost: 'low',
        translationMode: 'disabled',
      },
      prefill: 'rejected',
      nonStreamingOutputCeiling: 20480,
    },
  },
  {
    id: 'claude-opus-5',
    displayName: 'claude-opus-5',
    provider: 'Anthropic',
    pricing: { input: 5.0, output: 25.0, verifiedAt: '2026-09-12' },
    contextWindow: 1000000,
    maxOutputTokens: 128000,
    lifecycle: {
      status: 'active', offered: false, replacement: 'claude-opus-5-5',
    },
    costTier: 'frontier',
    capabilities: {
      sampling: 'unsupported',
      maxTokensField: 'max_tokens',
      reasoning: {
        kind: 'adaptive',
        values: ['low', 'medium', 'high', 'xhigh', 'max'],
        leastCost: 'low',
        translationMode: 'disabled',
      },
      prefill: 'rejected',
      nonStreamingOutputCeiling: 20480,
    },
  },
  {
    id: 'claude-fable-5-1',
    displayName: 'claude-fable-5.1',
    provider: 'Anthropic',
    pricing: { input: 10.0, output: 50.0, verifiedAt: '2026-09-12' },
    contextWindow: 1000000,
    maxOutputTokens: 128000,
    lifecycle: {
      status: 'active',
      note: 'Active. Tentative earliest retirement 2027-09-01; no deprecation announced.',
    },
    costTier: 'frontier',
    capabilities: {
      sampling: 'unsupported',
      maxTokensField: 'max_tokens',
      reasoning: {
        kind: 'adaptive',
        values: ['low', 'medium', 'high', 'xhigh', 'max'],
        leastCost: 'low',
        translationMode: 'adaptive',
      },
      prefill: 'rejected',
      nonStreamingOutputCeiling: 20480,
    },
  },
  claude55('claude-haiku-5-5', 0.1, 0.5, 'adaptive'),
  {
    id: 'claude-haiku-4-5-20251001',
    displayName: 'claude-haiku-4.5',
    provider: 'Anthropic',
    pricing: { input: 1.0, output: 5.0, verifiedAt: '2026-09-11' },
    contextWindow: 200000,
    maxOutputTokens: 64000,
    lifecycle: {
      status: 'active', offered: false, replacement: 'claude-haiku-5-5',
    },
    costTier: 'economy',
    capabilities: {
      sampling: 'temperature-or-top-p',
      maxTokensField: 'max_tokens',
      reasoning: { kind: 'extended', leastCost: 'off' },
      prefill: 'allowed',
      nonStreamingOutputCeiling: 20480,
    },
  },
  {
    id: 'claude-sonnet-4-5-20250929',
    displayName: 'claude-sonnet-4.5',
    provider: 'Anthropic',
    pricing: { input: 3.0, output: 15.0, verifiedAt: '2026-09-11' },
    contextWindow: 200000,
    maxOutputTokens: 64000,
    lifecycle: {
      status: 'deprecated',
      shutdownDate: '2026-11-30',
      offered: false,
      replacement: 'claude-sonnet-5-5',
      note: 'Provider retirement announced September 30, 2026.',
    },
    costTier: 'standard',
    capabilities: {
      sampling: 'temperature-or-top-p',
      maxTokensField: 'max_tokens',
      reasoning: { kind: 'extended', leastCost: 'off' },
      prefill: 'allowed',
      nonStreamingOutputCeiling: 20480,
    },
  },
  {
    id: 'claude-opus-4-5-20251101',
    displayName: 'claude-opus-4.5',
    provider: 'Anthropic',
    pricing: { input: 5.0, output: 25.0, verifiedAt: '2026-09-11' },
    contextWindow: 200000,
    maxOutputTokens: 64000,
    lifecycle: {
      status: 'legacy',
      offered: false,
      replacement: 'claude-opus-5-5',
      note: 'Superseded by Claude Opus 5. Anthropic lists it Active, with a tentative earliest retirement of 2026-11-24 and no announced deprecation.',
    },
    costTier: 'frontier',
    capabilities: {
      sampling: 'temperature-or-top-p',
      maxTokensField: 'max_tokens',
      reasoning: { kind: 'extended', leastCost: 'off' },
      prefill: 'allowed',
      nonStreamingOutputCeiling: 20480,
    },
  },

  {
    id: 'gemini-3.5-flash-lite',
    displayName: 'gemini-3.5-flash-lite',
    provider: 'Google',
    pricing: { input: 0.3, output: 2.5, verifiedAt: '2026-09-12' },
    contextWindow: 1048576,
    maxOutputTokens: 65536,
    lifecycle: {
      status: 'active',
      note: "FEED's default. GA 2026-07-21; Google's deprecation page announces no shutdown.",
    },
    costTier: 'economy',
    capabilities: {
      sampling: 'supported',
      maxTokensField: 'max_tokens',
      reasoning: {
        kind: 'thinking-level',
        values: ['minimal', 'low', 'medium', 'high'],
        leastCost: 'minimal',
      },
      prefill: 'allowed',
      fixedTemperature: 1.0,
    },
  },
  {
    id: 'gemini-3.6-flash',
    displayName: 'gemini-3.6-flash',
    provider: 'Google',
    pricing: { input: 0.75, output: 3.75, verifiedAt: '2026-09-12', changesOn: '2027-01-01' },
    contextWindow: 1048576,
    maxOutputTokens: 65536,
    lifecycle: {
      status: 'active',
      note: 'GA 2026-07-21, previous generation to 3.8 but able to run at minimal thinking (D27). No shutdown announced. First Google preset the monthly audit should expect to lose.',
    },
    costTier: 'economy',
    capabilities: {
      sampling: 'supported',
      maxTokensField: 'max_tokens',
      reasoning: {
        kind: 'thinking-level',
        values: ['minimal', 'low', 'medium', 'high'],
        leastCost: 'minimal',
      },
      prefill: 'allowed',
      fixedTemperature: 1.0,
    },
  },
  {
    id: 'gemini-3.8-flash',
    displayName: 'gemini-3.8-flash',
    provider: 'Google',
    pricing: { input: 0.75, output: 3.75, verifiedAt: '2026-09-12', changesOn: '2027-01-01' },
    contextWindow: 1048576,
    maxOutputTokens: 65536,
    lifecycle: {
      status: 'active',
      note: 'Newest Flash, GA 2026-09-02 (D8). No shutdown announced. Cannot disable thinking.',
    },
    costTier: 'economy',
    capabilities: {
      sampling: 'supported',
      maxTokensField: 'max_tokens',
      reasoning: {
        kind: 'thinking-level',
        values: ['low', 'medium', 'high'],
        leastCost: 'low',
      },
      prefill: 'allowed',
      fixedTemperature: 1.0,
    },
  },
  {
    id: 'gemini-3.1-pro-preview',
    displayName: 'gemini-3.1-pro-preview',
    provider: 'Google',
    pricing: { input: 2.0, output: 12.0, verifiedAt: '2026-09-12' },
    contextWindow: 1048576,
    maxOutputTokens: 65536,
    lifecycle: {
      status: 'preview',
      note: 'Preview. No stable 3.x Pro exists yet. Expect it to change or vanish within months; the monthly audit checks whether it has reached stable.',
    },
    costTier: 'standard',
    capabilities: {
      sampling: 'supported',
      maxTokensField: 'max_tokens',
      reasoning: {
        kind: 'thinking-level',
        values: ['low', 'medium', 'high'],
        leastCost: 'low',
      },
      prefill: 'allowed',
      fixedTemperature: 1.0,
    },
  },
  {
    id: 'gemini-2.5-flash-lite',
    displayName: 'gemini-2.5-flash-lite',
    provider: 'Google',
    pricing: { input: 0.1, output: 0.4, verifiedAt: '2026-09-11' },
    contextWindow: 1048576,
    maxOutputTokens: 65536,
    lifecycle: {
      status: 'active',
      offered: false,
      replacement: 'gemini-3.5-flash-lite',
      note: 'Closed to newer Google projects: they get 404 "no longer available to new users". Existing projects still work.',
    },
    costTier: 'economy',
    capabilities: {
      sampling: 'supported',
      maxTokensField: 'max_tokens',
      reasoning: { kind: 'none' },
      prefill: 'allowed',
    },
  },
  {
    id: 'gemini-2.5-flash',
    displayName: 'gemini-2.5-flash',
    provider: 'Google',
    pricing: { input: 0.3, output: 2.5, verifiedAt: '2026-09-11' },
    contextWindow: 1048576,
    maxOutputTokens: 65536,
    lifecycle: {
      status: 'deprecated', transitionDate: '2026-12-01',
      offered: false,
      replacement: 'gemini-3.5-flash-lite',
      note: 'Refused to newer projects, as 2.5 Flash-Lite is.',
    },
    costTier: 'economy',
    capabilities: {
      sampling: 'supported',
      maxTokensField: 'max_tokens',
      reasoning: { kind: 'none' },
      prefill: 'allowed',
    },
  },
  {
    id: 'gemini-2.5-pro',
    displayName: 'gemini-2.5-pro',
    provider: 'Google',
    pricing: { input: 1.25, output: 10.0, verifiedAt: '2026-09-11' },
    contextWindow: 1048576,
    maxOutputTokens: 65536,
    lifecycle: {
      status: 'deprecated', transitionDate: '2026-12-01',
      offered: false,
      replacement: 'gemini-3.8-flash',
      note: 'Refused to newer projects.',
    },
    costTier: 'standard',
    capabilities: {
      sampling: 'supported',
      maxTokensField: 'max_tokens',
      reasoning: { kind: 'none' },
      prefill: 'allowed',
    },
  },
  {
    id: 'gemini-3-flash-preview',
    displayName: 'gemini-3-flash-preview',
    provider: 'Google',
    pricing: { input: 0.5, output: 3.0, verifiedAt: '2026-09-11' },
    contextWindow: 1048576,
    maxOutputTokens: 65536,
    lifecycle: {
      status: 'deprecated',
      offered: false,
      replacement: 'gemini-3.8-flash',
      note: 'Preview, superseded by the stable 3.x Flash line.',
    },
    costTier: 'economy',
    capabilities: {
      sampling: 'supported',
      maxTokensField: 'max_tokens',
      reasoning: {
        kind: 'thinking-level',
        values: ['minimal', 'low', 'medium', 'high'],
        leastCost: 'minimal',
      },
      prefill: 'allowed',
      fixedTemperature: 1.0,
    },
  },
] as const;

export const CATALOGUE: readonly CatalogueEntry[] = CATALOGUE_BASE;

export const findCatalogueEntry = (id: string | null | undefined): CatalogueEntry | undefined =>
  id ? CATALOGUE.find((entry) => entry.id === id) : undefined;

export type ModelIdentity = Pick<CatalogueEntry, 'id' | 'provider' | 'lifecycle'>;
// Compact recovery metadata, without obsolete generation profiles/prices.
export const HISTORICAL_MODELS: readonly ModelIdentity[] = [
  { id: 'gpt-5.6-luna', provider: 'OpenAI', lifecycle: { status: 'legacy', offered: false, replacement: 'gpt-6-luna' } },
  { id: 'gpt-5.6-terra', provider: 'OpenAI', lifecycle: { status: 'legacy', offered: false, replacement: 'gpt-6.1-terra' } },
  { id: 'gpt-5.6-sol', provider: 'OpenAI', lifecycle: { status: 'legacy', offered: false, replacement: 'gpt-6.1-sol' } },
  { id: 'gpt-5-nano-2025-08-07', provider: 'OpenAI', lifecycle: { status: 'deprecated', offered: false, replacement: 'gpt-6-luna', shutdownDate: '2026-12-11' } },
  { id: 'gpt-5-nano', provider: 'OpenAI', lifecycle: { status: 'deprecated', offered: false, replacement: 'gpt-6-luna', shutdownDate: '2026-12-11' } },
  { id: 'gpt-5-mini-2025-08-07', provider: 'OpenAI', lifecycle: { status: 'deprecated', offered: false, replacement: 'gpt-6-luna', shutdownDate: '2026-12-11' } },
  { id: 'gpt-5-mini', provider: 'OpenAI', lifecycle: { status: 'deprecated', offered: false, replacement: 'gpt-6-luna', shutdownDate: '2026-12-11' } },
  { id: 'gpt-5-2025-08-07', provider: 'OpenAI', lifecycle: { status: 'deprecated', offered: false, replacement: 'gpt-6.1-sol', shutdownDate: '2026-12-11' } },
  { id: 'gpt-5', provider: 'OpenAI', lifecycle: { status: 'deprecated', offered: false, replacement: 'gpt-6.1-sol', shutdownDate: '2026-12-11' } },
  { id: 'gpt-4.1-2025-04-14', provider: 'OpenAI', lifecycle: { status: 'deprecated', offered: false, replacement: 'gpt-6-luna', shutdownDate: '2027-01-14' } },
  { id: 'gpt-4.1', provider: 'OpenAI', lifecycle: { status: 'deprecated', offered: false, replacement: 'gpt-6-luna', shutdownDate: '2027-01-14' } },
  { id: 'gpt-4.1-mini-2025-04-14', provider: 'OpenAI', lifecycle: { status: 'deprecated', offered: false, replacement: 'gpt-6-luna', shutdownDate: '2027-01-14' } },
  { id: 'gpt-4.1-mini', provider: 'OpenAI', lifecycle: { status: 'deprecated', offered: false, replacement: 'gpt-6-luna', shutdownDate: '2027-01-14' } },
  { id: 'gpt-4.1-nano-2025-04-14', provider: 'OpenAI', lifecycle: { status: 'retired', offered: false, replacement: 'gpt-6-luna', shutdownDate: '2026-10-23' } },
  { id: 'gpt-4.1-nano', provider: 'OpenAI', lifecycle: { status: 'retired', offered: false, replacement: 'gpt-6-luna', shutdownDate: '2026-10-23' } },
  { id: 'gpt-4o-2024-05-13', provider: 'OpenAI', lifecycle: { status: 'retired', offered: false, replacement: 'gpt-6-luna', shutdownDate: '2026-10-23' } },
  { id: 'gpt-4o-mini-2024-07-18', provider: 'OpenAI', lifecycle: { status: 'deprecated', offered: false, replacement: 'gpt-6-luna', shutdownDate: '2027-01-14' } },
  { id: 'gpt-4o-mini', provider: 'OpenAI', lifecycle: { status: 'deprecated', offered: false, replacement: 'gpt-6-luna', shutdownDate: '2027-01-14' } },
  { id: 'gemini-3-pro-preview', provider: 'Google', lifecycle: { status: 'retired', offered: false, replacement: 'gemini-3.1-pro-preview', shutdownDate: '2026-03-09' } },
];
export const findModelIdentity = (id: string | null | undefined): ModelIdentity | undefined =>
  findCatalogueEntry(id) ?? HISTORICAL_MODELS.find((entry) => entry.id === id);
export const isRetiredModel = (model: ModelIdentity, today = new Date().toISOString().slice(0, 10)): boolean =>
  model.lifecycle.status === 'retired' || Boolean(model.lifecycle.shutdownDate && model.lifecycle.shutdownDate <= today);
export const modelRetirementMessage = (id: string): string | undefined => {
  const model = findModelIdentity(id);
  if (!model || !isRetiredModel(model)) return undefined;
  return `${model.id} has been shut down. Choose ${model.lifecycle.replacement ?? 'a current model'} in AI Configuration.`;
};

export const selectableEntries = (): CatalogueEntry[] =>
  CATALOGUE.filter(
    (entry) => !isRetiredModel(entry) && entry.lifecycle.offered !== false
  );

const inferCapabilities = (
  provider: CatalogueEntry['provider'],
  id: string
): ModelCapabilities => {
  switch (provider) {
    case 'Anthropic': {
      const dated = /-\d{8}$/.test(id);
      return {
        sampling: dated ? 'temperature-or-top-p' : 'unsupported',
        maxTokensField: 'max_tokens',
        reasoning: { kind: 'extended', leastCost: 'off' },
        prefill: dated ? 'allowed' : 'rejected',
        nonStreamingOutputCeiling: 20480,
      };
    }
    case 'OpenAI': {
      const reasoningFamily = /^(gpt-[5-9]|gpt-\d{2,}|o\d)/.test(id);
      return {
        sampling: reasoningFamily ? 'unsupported' : 'supported',
        maxTokensField: reasoningFamily ? 'max_completion_tokens' : 'max_tokens',
        reasoning: reasoningFamily
          ? { kind: 'effort', values: ['low', 'medium', 'high'], leastCost: 'low' }
          : { kind: 'none' },
        prefill: 'allowed',
      };
    }
    case 'Google': {
      const thinks = /^gemini-(?:[3-9]|\d{2,})/.test(id);
      return {
        sampling: 'supported',
        maxTokensField: 'max_tokens',
        reasoning: thinks
          ? { kind: 'thinking-level', values: ['low', 'high'], leastCost: 'low' }
          : { kind: 'none' },
        prefill: 'allowed',
        ...(thinks ? { fixedTemperature: 1.0 } : {}),
      };
    }
  }
};

export const capabilitiesFor = (
  provider: CatalogueEntry['provider'],
  id: string
): ModelCapabilities => {
  const entry = findCatalogueEntry(id);
  return entry?.provider === provider ? entry.capabilities : inferCapabilities(provider, id);
};

export interface ResolvedReasoning {
  value?: string;
  warnings: string[];
}

export const resolveReasoning = (
  capabilities: ModelCapabilities,
  requested?: string | null
): ResolvedReasoning => {
  const warnings: string[] = [];
  const { reasoning } = capabilities;

  if (reasoning.kind === 'none') {
    if (requested) {
      warnings.push(
        `This model has no thinking or reasoning control, so the configured level "${requested}" was not sent.`
      );
    }
    return { warnings };
  }

  if (reasoning.kind === 'extended') {
    if (requested && requested !== 'off') {
      warnings.push(
        `Extended thinking stays off for this work, so the configured level "${requested}" was not sent.`
      );
    }
    return { warnings };
  }

  if (!requested) return { value: reasoning.leastCost, warnings };

  if (reasoning.values.includes(requested)) return { value: requested, warnings };

  warnings.push(
    `This model does not accept the thinking level "${requested}" (it accepts ${reasoning.values
      .map((value) => `"${value}"`)
      .join(', ')}). Using "${reasoning.leastCost}".`
  );
  return { value: reasoning.leastCost, warnings };
};
