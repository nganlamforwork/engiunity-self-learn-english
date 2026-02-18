# Writing Module — Requirements Overview

## Purpose

This folder contains **requirements** for the **Writing** module of the English learning platform: IELTS Writing practice, AI-powered grading, and sample answer generation.

## Scope

The Writing module is independent of sessions (unlike Speaking Simulation). It is built around **prompts** (exam tasks) and **attempts** (user submissions). A user can take the same prompt multiple times for practice; each attempt is graded once and can have its own sample-answer generations.

## Document Index

| Document | Description |
|----------|-------------|
| [README.md](./README.md) | This file — module overview and index |
| [ielts-mock-test-ai-grading.md](./ielts-mock-test-ai-grading.md) | **IELTS Writing Mock Test with AI Grading** — full feature spec: exam sources (SYSTEM / USER / AI), display names, edit name/metadata, taking the test, AI grading with highlights, sample answers (REFINE / CREATE), supporting features |

## Planned Features (High Level)

1. **IELTS Writing Mock Test with AI Grading** (documented)
   - Exam prompts: SYSTEM (admin upload), USER (user upload), AI (Task 2 only); **display name** for UI (SYSTEM/USER set by user; AI auto if empty).
   - **Edit name and metadata** for prompts (like Speaking Simulation).
   - Test-taking UI: full-screen, countdown, word count, resizable split (prompt \| response), submit on exit.
   - AI grading per attempt (IELTS criteria, segment-level feedback with highlights).
   - Sample answers: REFINE (once per attempt, +0.5–1.0 band) and CREATE (per prompt, 0.5–2.0 band, no duplicate band).
   - Supporting features: e.g. band history, compare with sample, quick-fix suggestions, export/print.

Further features (e.g. task banks, filters, analytics) will be documented here as they are designed.

## Conventions

- All docs in this folder are written in **English**.
- AI prompts used by the system must be **100% in English** and aligned with product rules.
- Cross-references: [AI Integration](../ai-integration/README.md), [Speaking Simulation](../speaking/) for patterns (grading, REFINE/CREATE, edit metadata).

## Related Documentation

- [AI Integration](../ai-integration/README.md) — API keys, usage limits, model selection
- [AI Constants & Enums](../ai-integration/constants-and-enums.md) — `AIFeature` (including Writing)
- [Speaking Simulation](../speaking/) — grading and example-response (REFINE/CREATE), edit session name/metadata
