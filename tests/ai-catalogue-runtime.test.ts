// SPDX-License-Identifier: AGPL-3.0-or-later
import { afterEach, describe, expect, it, vi } from "vitest";
import { CATALOGUE, DEFAULT_MODEL_ID, findCatalogueEntry, findModelIdentity, HISTORICAL_MODELS, isRetiredModel, selectableEntries } from "@/lib/ai/catalogue";
import { getModelNames, getModelSpecByModel } from "@/lib/ai/model-specs";
import { providerParameters } from "@/lib/ai/provider-parameters";
import { translateText, translateTextBatch, BatchResponseValidationError } from "@/lib/ai/translate";

import { validateApiKey } from "@/lib/ai/validate";
import { lifecycleNotice } from "@/components/translation/ai-config/model-notices";

vi.mock("@/lib/ai/system-prompt-store", () => ({ getActiveTranslationPrompt: vi.fn().mockResolvedValue(null) }));
afterEach(() => vi.unstubAllGlobals());

describe("curated 2.1.0 catalogue", () => {
  it("offers exactly the approved models in provider order, leaving Google unchanged", () => {
    expect(getModelNames("OpenAI")).toEqual(["gpt-6-luna", "gpt-6.1-terra", "gpt-6.1-sol", "gpt-6-astra", "Custom"]);
    expect(getModelNames("Anthropic")).toEqual(["claude-sonnet-5.5", "claude-opus-5.5", "claude-fable-5.1", "claude-haiku-5.5", "Custom"]);
    expect(getModelNames("Google")).toEqual(["gemini-3.5-flash-lite", "gemini-3.6-flash", "gemini-3.8-flash", "gemini-3.1-pro-preview", "Custom"]);
    expect(new Set([...CATALOGUE, ...HISTORICAL_MODELS].map(e => e.id)).size).toBe(CATALOGUE.length + HISTORICAL_MODELS.length);
    expect(getModelSpecByModel(DEFAULT_MODEL_ID)).toMatchObject({ inputPrice: 0.3, outputPrice: 2.5 });
    expect(findCatalogueEntry("gpt-6-sol")?.lifecycle.offered).toBe(false);
    expect(CATALOGUE.some(e => /^gpt-[45]/.test(e.id))).toBe(false);
    expect(findModelIdentity("gpt-5-mini")?.lifecycle.replacement).toBe("gpt-6-luna");
    expect(findCatalogueEntry("gemini-4-argon")).toBeUndefined();
    for (const entry of [...CATALOGUE, ...HISTORICAL_MODELS]) {
      if (entry.lifecycle.replacement) expect(selectableEntries().some(e => e.id === entry.lifecycle.replacement)).toBe(true);
    }
  });

  it("uses each model's low-cost defaults and respects sampling on current and unlisted profiles", () => {
    for (const model of ["gpt-6-luna", "gpt-6.1-terra", "gpt-6-sol"]) {
      expect(providerParameters({ serviceType: "OpenAI", model, temperature: 0, topP: 0 }, 2048))
        .toEqual({ max_completion_tokens: 2048, reasoning_effort: "none", temperature: 0, top_p: 0 });
    }
    for (const model of ["gpt-6.1-sol", "gpt-6-astra"]) {
      expect(providerParameters({ serviceType: "OpenAI", model, temperature: 0.7, topP: 1 }, 2048))
        .toEqual({ max_completion_tokens: 2048, reasoning_effort: "low" });
    }
    expect(providerParameters({ serviceType: "Anthropic", model: "claude-sonnet-5-5" }, 2048))
      .toEqual({ max_tokens: 2048, thinking: { type: "between_tools" }, output_config: { effort: "low" } });
    for (const model of ["claude-opus-5-5", "claude-haiku-5-5", "claude-fable-5-1"]) {
      expect(providerParameters({ serviceType: "Anthropic", model, temperature: 0.7, topP: 1 }, 2048))
        .toEqual({ max_tokens: 2048, thinking: { type: "adaptive" }, output_config: { effort: "low" } });
    }
    expect(providerParameters({ serviceType: "Anthropic", model: "claude-sonnet-5" }, 2048))
      .toEqual({ max_tokens: 2048, thinking: { type: "disabled" } });
    expect(providerParameters({ serviceType: "Anthropic", model: "claude-haiku-4-5-20251001", temperature: 0, topP: 0.5 }, 2048))
      .toEqual({ max_tokens: 2048, temperature: 0 });
    expect(providerParameters({ serviceType: "Google", model: DEFAULT_MODEL_ID, temperature: 0, topP: 0 }, 2048))
      .toEqual({ maxOutputTokens: 2048, temperature: 1, topP: 0, thinkingConfig: { thinkingLevel: "MINIMAL" } });
    expect(() => providerParameters({ serviceType: "Google", model: "gpt-5.6-luna" }, 2048)).toThrow("selected model");
    expect(providerParameters({ serviceType: "OpenAI", model: "unknown-custom" }, 2048)).toEqual({ max_tokens: 2048 });
  });

  it("keeps withdrawals separate from shutdowns and recognizes deadlines and rerouting", () => {
    const sonnet = findModelIdentity("claude-sonnet-4-5-20250929")!;
    expect(isRetiredModel(sonnet, "2026-11-29")).toBe(false);
    expect(isRetiredModel(sonnet, "2026-11-30")).toBe(true);
    expect(lifecycleNotice(findModelIdentity("claude-sonnet-5"))?.label).toBe("Legacy");
    expect(lifecycleNotice(findModelIdentity("gpt-4.1-nano"))?.label).toBe("Retired");
    expect(lifecycleNotice(findModelIdentity("gemini-2.5-pro"))?.detail).toContain("automatically routes");
    expect(findModelIdentity("gemini-2.5-flash-lite")?.lifecycle).toMatchObject({ status: "active", offered: false });
  });

  it.each(["gpt-4.1-nano", "gpt-4.1-nano-2025-04-14", "gpt-4o-2024-05-13", "gemini-3-pro-preview"])("rejects retired %s before any single, batch, or metadata request", async model => {
    const fetchMock = vi.fn(); vi.stubGlobal("fetch", fetchMock);
    const serviceType = model.startsWith("gemini") ? "Google" as const : "OpenAI" as const;
    const params = { serviceType, model, apiKey: "fixture-key" };
    await expect(translateText(params, "Hello", "Spanish")).rejects.toMatchObject({ failure: "misconfigured" });
    await expect(translateTextBatch(params, [{ id: "1", text: "Hello" }], "Spanish")).rejects.toMatchObject({ failure: "misconfigured" });
    expect(await validateApiKey(serviceType, params.apiKey, model)).toMatchObject({ ok: false, message: expect.stringContaining("shut down") });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("single and batch serialized REST contracts", () => {
  it.each(CATALOGUE.filter(e => !isRetiredModel(e)))("uses the selected $id and bounded defaults on both paths", async (entry) => {
    const fetchMock = vi.fn(async (_url, init) => {
      const body = JSON.parse(init.body);
      const isBatch = entry.provider === "Google" ? Boolean(body.generationConfig.responseSchema)
        : entry.provider === "OpenAI" ? Boolean(body.response_format)
          : body.system.includes("translations array");
      const text = isBatch ? JSON.stringify({ translations: [{ id: "1", text: "Hola" }] }) : "Hola";
      return Response.json(entry.provider === "Google" ? { candidates: [{ content: { parts: [{ text }] } }] }
        : entry.provider === "OpenAI" ? { choices: [{ message: { content: text } }] }
          : { content: [{ type: "text", text }] });
    });
    vi.stubGlobal("fetch", fetchMock);
    const params = { serviceType: entry.provider, model: entry.id, apiKey: "secret-key", temperature: 0, topP: 0.4, maxTokens: 999999, thinkingLevel: "high" };
    expect((await translateText(params, "Hello", "Spanish")).text).toBe("Hola");
    expect((await translateTextBatch(params, [{ id: "1", text: "Hello" }], "Spanish")).translations[0].text).toBe("Hola");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    for (const [url, init] of fetchMock.mock.calls) {
      expect(url).not.toContain(params.apiKey);
      const body = JSON.parse(init.body);
      const options = entry.provider === "Google" ? body.generationConfig : body;
      if (entry.provider === "Google") expect(url).toContain(entry.id);
      else expect(body.model).toBe(entry.id);
      const budget = options.maxOutputTokens ?? options.max_completion_tokens ?? options.max_tokens;
      expect(budget).toBeLessThanOrEqual(16384);
      expect(JSON.stringify(options)).not.toMatch(/"(?:effort|reasoning_effort|thinkingLevel)":"(?:high|HIGH)"/);
      if (entry.capabilities.sampling === "unsupported") {
        expect(options.temperature).toBeUndefined();
        expect(options.top_p).toBeUndefined();
      }
    }
  });

  it("rejects truncated Google output before accepting even valid JSON", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ candidates: [{ finishReason: "MAX_TOKENS", content: { parts: [{ text: '{"translations":[{"id":"1","text":"Hola"}]}' }] } }] })));
    await expect(translateTextBatch({ serviceType: "Google", model: DEFAULT_MODEL_ID, apiKey: "key" }, [{ id: "1", text: "Hello" }], "Spanish"))
      .rejects.toBeInstanceOf(BatchResponseValidationError);
  });

  it("reports Anthropic refusal without treating it as splittable malformed output", async () => {
    const fetchMock = vi.fn(async () => Response.json({ stop_reason: "refusal", content: [] }));
    vi.stubGlobal("fetch", fetchMock);
    const params = { serviceType: "Anthropic" as const, model: "claude-opus-5-5", apiKey: "key" };
    const error = await translateTextBatch(params, [{ id: "1", text: "Hello" }], "Japanese").catch(e => e);
    expect(error.message).toContain("declined");
    expect(error).not.toBeInstanceOf(BatchResponseValidationError);
    await expect(translateText(params, "Hello", "Japanese")).rejects.toThrow("declined");
  });

  it("does not send another generation after the shared invocation deadline", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(translateTextBatch({ serviceType: "Google", model: DEFAULT_MODEL_ID,
      apiKey: "key", requestDeadline: Date.now() - 1 }, [{ id: "1", text: "Hello" }], "Spanish"))
      .rejects.toThrow("could not complete");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
