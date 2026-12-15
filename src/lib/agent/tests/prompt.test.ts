import { describe, expect, it } from 'vitest';
import { buildRepairPrompt, buildSystemPrompt } from '../prompt';

const SNIPPET = '## A2UI\nComponents: Column, HeroBanner, HeroSplit';

describe('buildSystemPrompt', () => {
  it('builds the chat prompt by default', () => {
    const prompt = buildSystemPrompt(SNIPPET);
    expect(prompt).toContain('surface("answer")');
    expect(prompt).not.toContain('surface("page")');
    expect(prompt).toContain('## Données Solébrise');
    expect(prompt.endsWith(SNIPPET)).toBe(true);
  });

  it('builds the page prompt: hero first, sections, related requests', () => {
    const prompt = buildSystemPrompt(SNIPPET, undefined, 'page');
    expect(prompt).toContain('surface("page")');
    expect(prompt).toContain('HeroBanner');
    expect(prompt).toContain('HeroSplit');
    expect(prompt).toContain('root = Column');
    expect(prompt).toContain('Event("ask"');
    expect(prompt).toContain('## Données Solébrise');
    expect(prompt.endsWith(SNIPPET)).toBe(true);
  });

  it('no longer asks for the root first: the page is shown once complete', () => {
    for (const mode of ['chat', 'page'] as const) {
      expect(buildSystemPrompt(SNIPPET, undefined, mode)).not.toContain('pendant que tu');
    }
  });
});

describe('buildRepairPrompt', () => {
  it('gives the model the validation error and asks for the whole answer again', () => {
    const prompt = buildRepairPrompt('Unknown component: Carousel');
    expect(prompt).toContain('invalide');
    expect(prompt).toContain('Unknown component: Carousel');
  });
});
