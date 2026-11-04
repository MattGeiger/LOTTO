# AI model catalog refresh — Version 2.1.0

## Authorization and scope

The owner approved implementation and WTH production release on November 4,
2026. Work stays within the existing six-step wizard and REST adapter patterns.
The release replaces six presets, preserves Google selections and the Google /
Gemini 3.5 Flash-Lite default, and excludes Gemini 4 Argon. No dependencies,
schema, saved credentials, operating settings, or other agency deployments change.
The owner confirms no current deployment uses GPT-4/5 configurations.

## Implementation sequence

1. Replace OpenAI 5.6 presets with GPT-6 Luna, GPT-6.1 Terra and GPT-6.1 Sol;
   retain GPT-6 Astra. Support GPT-6 Sol through Custom only.
2. Replace Claude Sonnet 5, Opus 5 and Haiku 4.5 presets with their 5.5
   successors; retain Fable 5.1. Keep useful older Claude/Google profiles
   unlisted. Separate withdrawn presets from provider retirement.
3. Represent Claude thinking modes explicitly, use low-cost internal defaults,
   and keep UI sampling controls consistent with request parameters. Prefill
   current reference prices/limits and explain Haiku's prompt-size price tier.
4. Remove full unused GPT-4/5 and retired-model generation profiles. Retain
   compact lifecycle identities so old records remain editable and known dead
   IDs fail before a provider request. Preserve conservative unknown Custom
   handling; do not silently switch a saved model.
5. Update README, changelog, in-app notes, release records, staff guide, parity
   documentation and current-state roadmap notes. Preserve historical evidence.
6. Verify exact preset lists, parameters on single/batch paths, encrypted-key
   preservation, lifecycle notices, free metadata checks, request/write counts,
   truncation and failure handling. Run targeted/full tests, type checks, lint,
   build, legacy scan and automated browser smoke. No preview or physical-device
   gate is required for this owner-approved scope. Live paid generation has no
   authorized budget and is excluded.
7. Set package/root lock versions to 2.1.0, deploy isolated tracked source only
   to WTH production, verify hosted version/notes and public behavior, and record
   receipts. Preserve unrelated workspace edits. Clean local build output.

Operational defaults remain adaptive 8,192 output tokens, a 16,384 ceiling,
100 compatible rows per batch, exact ID validation, one bulk write, bounded
deadlines and one validation split. Save/activation never generates billed text.

## Official sources

The offered model IDs, in provider order, are:

| Provider | Presets |
| --- | --- |
| OpenAI | `gpt-6-luna`, `gpt-6.1-terra`, `gpt-6.1-sol`, `gpt-6-astra` |
| Anthropic | `claude-sonnet-5-5`, `claude-opus-5-5`, `claude-fable-5-1`, `claude-haiku-5-5` |
| Google | `gemini-3.5-flash-lite`, `gemini-3.6-flash`, `gemini-3.8-flash`, `gemini-3.1-pro-preview` |

GPT-6 Sol has an explicit unlisted profile. Old Claude and live Google profiles
remain available for saved/Custom configurations. GPT-4/5 full profiles, unused
FEED language coverage, account allowances, forced-tool metadata and helper
exports were removed after checking all repository consumers. Historical
identities retain provider, lifecycle and an offered replacement, without
pretending an owner-withdrawn preset is already shut down. Actual shutdown
dates are checked before provider requests, including recognized aliases.

Sources were reviewed November 4, 2026. They establish documented contracts,
not account-specific visibility, credit, latency or generation success.

- [OpenAI model catalog](https://developers.openai.com/api/docs/models)
- [OpenAI GPT-6 migration](https://developers.openai.com/api/docs/guides/latest-model)
- [OpenAI deprecations](https://developers.openai.com/api/docs/deprecations)
- [Claude model catalog](https://platform.claude.com/docs/en/models/overview)
- [Sonnet 5.5 migration](https://platform.claude.com/docs/en/models/sonnet-5-5/migration-guide)
- [Opus 5.5 migration](https://platform.claude.com/docs/en/models/opus-5-5/migration-guide)
- [Haiku 5.5 migration](https://platform.claude.com/docs/en/models/haiku-5-5/migration-guide)
- [Claude retirements](https://platform.claude.com/docs/en/about-claude/model-deprecations)
- [Google lifecycle](https://aistudio.google.com/docs/deprecations)
- [Google pricing](https://aistudio.google.com/docs/pricing)

## Periodic manual review

At each catalog audit, check official model IDs, availability, retirement versus
earliest-retirement wording, request parameters, prices and announced changes.
Keep replacement targets offered, verify Custom compatibility separately, and
record source dates. Account access and generation success are separate facts
from public documentation or a free model-metadata lookup. No automated polling
or recurring audit is introduced by this release.

## Validation completed before production

- Production dependency audit: 18 affected packages (5 low, 2 moderate,
  10 high, 1 critical). No dependency resolution changed.
- Focused AI suites: 8 files / 73 tests passed, including every offered model
  and retained profile on single and batch paths, zero provider requests for
  known retired IDs, and all six steps for each replacement model.
- Full suite: 146 files / 1,123 tests passed, 1 expected skip on the unchanged
  rerun. The first full run timed out in Hanoi progression and offline Memory
  Grid; both unchanged files passed isolation (15 tests), then the complete
  default-worker rerun passed. Assertions and worker settings were not changed.
- ESLint and TypeScript passed. A clean checkout initially lacked generated
  Next image declarations; the production build generated them and the
  subsequent standalone type check passed.
- Production build passed using Node 24.22.1 and synthetic local configuration,
  without loading agency credentials. A worktree dependency symlink was replaced
  with a local clone after Turbopack correctly rejected an external symlink.
- Legacy scan: 49 chunks passed. Automated modern-Chromium smoke passed Home
  and login hydration/interactivity. Synthetic auth/backend errors and missing
  Home main content were reported as environmental warnings; this is not a
  physical-device or production-backend acceptance result.
- The built login visibly shows 2.1.0 and opens its new release-notes dialog.
- A separate local development browser review verified both refreshed provider
  dropdowns and all six Haiku 5.5 steps: exact API ID, $0.10/$0.50 base rates,
  tier note, 1M/128K capability limits, 8,192 translation budget, omitted
  sampling controls and the final naming/status screen. The fake-key draft
  was cancelled; the local configuration list remained empty. This review
  used synthetic local settings and did not contact a provider or production.
- No live provider generation was purchased. Metadata tests use mocked provider
  responses; no production AI configuration was created, changed or activated.

## Production release procedure

Verify WTH project/account and current deployment before upload. Preserve the
existing production runtime diagnostic unchanged: `src/instrumentation.ts`
is carried verbatim from the owner-approved production diagnostic, with no
change to its logging or runtime behavior. The original workspace's untracked
copy and other runtime-maintenance edits remain untouched. Public configuration documents
are release-scoped, so follow the existing explicit publication procedure in
`PUBLIC_CONFIGURATION_PUBLICATION.md` when activating 2.1.0. A package version
bump alone must not leave public catalog/pack reads on a mismatched document.
Do not change the Worker, saved operating configuration, staff credentials or
other agencies to accomplish this release. Record actual hosted verification
and deployment identities only after they have been observed.
