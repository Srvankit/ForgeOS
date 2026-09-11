import { describe, it, expect } from 'vitest';
import { sendChatMessage, PROMPT_PRESETS, AI_MODELS } from '../services/ai/aiProvider';

describe('ForgeOS AI Intelligence Provider', () => {
  it('exposes defined models and prompt presets', () => {
    expect(AI_MODELS.length).toBeGreaterThanOrEqual(3);
    expect(PROMPT_PRESETS.length).toBeGreaterThanOrEqual(4);
    expect(PROMPT_PRESETS[0]).toHaveProperty('title');
    expect(PROMPT_PRESETS[0]).toHaveProperty('prompt');
  });

  it('generates domain-aware offline responses for checkout prompts', async () => {
    const result = await sendChatMessage(
      'Suggest checkout retry flow with exponential backoff',
      []
    );

    expect(result.text).toContain('checkout');
    expect(result.recommendations.length).toBeGreaterThan(0);
    expect(result.tokens).toBeGreaterThan(50);
  });

  it('generates security-focused recommendations for audit requests', async () => {
    const result = await sendChatMessage(
      'Audit API Gateway security and rate limiting',
      []
    );

    expect(result.text.toLowerCase()).toContain('security');
    expect(result.recommendations.length).toBeGreaterThanOrEqual(2);
  });
});
