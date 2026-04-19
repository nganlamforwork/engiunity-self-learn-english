# Engiunity Visual Style Guide

This document defines the **aesthetic and design personality** of Engiunity. Read this before designing or building any new page or component. Screenshots to reference are in `front-end/public/screens/`.

---

## Overall Design Character

Engiunity feels like a **friendly, modern study companion** — clean and professional enough to be taken seriously, but warm and approachable enough that studying doesn't feel like a chore. Think Notion-level cleanliness mixed with a bit of Duolingo's personality.

Key adjectives: **clean, friendly, bright, legible, encouraging.**

It is NOT: retro, dark/moody, loud/busy, or corporate-flat.

---

## The Tonal Hierarchy — Most Important Rule

Different page types carry different emotional weight. The further into a task the user goes, the more the UI steps back and gets out of the way.

```
Overview / Hub pages        →  Most expressive, colorful, playful
Browse / List pages         →  Medium — content-focused, light color accents
Active session / Task pages →  Most minimal, near-distraction-free
```

### Level 1 — Overview / Hub (e.g. main overview, speaking overview, writing overview)

**Feel**: Welcoming, inviting, "look at everything you can do."

- Large hero banner with soft light-blue background (`bg-primary/8` or `bg-sky-50`) and playful **illustrations** (books, graduation cap, pencils, sparkles). Illustrations sit on the right, text on the left.
- Feature cards have **pastel-tinted colored backgrounds** per skill area:
  - Vocab → blue-tinted (`bg-blue-50`, `bg-primary/10`)
  - Speaking → pink-tinted (`bg-pink-50`, `bg-pink/10`)
  - Writing → orange-tinted (`bg-orange-50`, `bg-orange/10`)
- Bold **italic** page/section headings in brand primary color
- Stat/achievement badges (streaks, rank) visible and bright
- Generous whitespace — cards breathe, nothing feels crowded

### Level 2 — Browse / List (e.g. all writing tasks, wordbook, session list)

**Feel**: Organized, scannable, "find what you need quickly."

- Stat summary cards at the top with **very lightly tinted backgrounds** (blue, green, red at ~8–10% opacity) — one card per key metric
- Card grid or table for content items — white cards, clean borders, no decorative tints
- Color used only for badges and state indicators (level tags, status pills)
- No hero illustrations — just a page title with icon and subtitle
- Action buttons (primary CTA, filters) are prominent but not dominant
- Hover states reveal actions that are otherwise hidden

### Level 3 — Active Session / Task (e.g. speaking simulation parts, writing editor, CAM session)

**Feel**: Focused, calm, "just you and the task."

- Near-white canvas. Cards have only a subtle border — no colored backgrounds
- The **topic/title heading** is the main color element (bold italic in primary blue) — everything else is neutral
- Progress stepper (if present) is compact and sits in a header/corner, not center-stage
- Input areas (textarea, note panel) are borderless or very lightly bordered
- CTA button is the one obvious colored element on screen
- No illustrations, no decorative accents

---

## Color Personality

### Brand Blue (Primary)

Sky/cyan-leaning blue. Used for:
- All **page titles and session headings** (bold italic)
- Active sidebar items, links
- Interactive keywords highlighted in reading passages
- Progress stepper active state
- Primary CTA buttons

This is the "voice" of the product. When something is important or branded, it's this blue.

### Green (Success)

Used for:
- Completed progress steps (filled circle with checkmark)
- "Đã ôn tập" / reviewed / correct states
- "Lịch sử làm" CTA (teal-green, slightly softer)
- Score indicators (good scores)
- Completion messages

Green means "done well" or "you achieved something."

### Orange / Amber (Caution / Practice)

Used for:
- Practice/training mode (as opposed to exam mode) — warm, encouraging, not alarming
- "Needs improvement" result sections (soft orange tint)
- Unsaved/draft states
- Medium difficulty level badges (B2 etc.)

Orange says "this is a practice space, no pressure" or "worth your attention but not urgent."

### Red / Rose (Alert / Review Needed)

Used for:
- "Cần ôn tập" / needs review stat cards
- Error states
- Word count too low
- Destructive actions

Used sparingly — only when something genuinely needs the user's attention.

### Pastel Skill Colors (Overview pages only)

Each skill gets its own hue to help users orient themselves. These only appear on overview/feature card backgrounds — not inside session pages.

| Skill | Tint |
|---|---|
| Vocab | Blue / cyan |
| Speaking | Pink / rose |
| Writing | Orange / warm |
| Listening | Gray (coming soon — muted) |

---

## Typography Personality

### The Signature: Bold Italic in Primary Blue

Every page and session has a **bold italic heading in brand blue**. This is the strongest brand expression. Examples from screens:

- `"Làm Bài Tập Writing"` — italic bold, primary blue
- `"AI & Future Technology"` — italic bold, primary blue
- `"The Future Of AI And Automation"` — italic bold, primary blue
- `"Wordbook"` — italic bold, primary blue

This is what gives the UI its friendly-but-sharp personality. It reads as confident and approachable, not corporate.

**Rule**: Every major page/session heading should be italic + bold + primary color. Never use this style for body text.

### Body Text

Regular weight, neutral dark (`foreground`). Let content breathe — no decorative body text styling.

### Metadata / Labels

`text-muted-foreground`, small (`text-sm` or `text-xs`). Used for subtitles, timestamps, supplementary info.

### Inline Highlighted Words (CAM Contextualization)

Target vocabulary in reading passages is highlighted in **primary blue bold** to draw attention without disrupting reading flow.

---

## Cards

### Overview Feature Cards

Rounded (`rounded-xl` or `rounded-2xl`), soft pastel tinted background matching the skill, larger icon container, bold title, short description. Hover lifts slightly.

### Content/Data Cards (Browse pages)

White background, `border border-border`, `rounded-xl`, `shadow-sm`. Content-first — icon only if meaningful (e.g. word POS badge, task thumbnail). No decorative tints.

### Stat Summary Cards (top of Browse pages)

Light tinted background at 8–10% opacity, large number, small label, icon on the right at 20–30% opacity as a decorative watermark. Three in a row for key metrics.

### Session Panel Cards

White with very subtle border. No shadow. Padding `p-4` to `p-6`. Used as containers for question prompts, note areas, topic cards. They exist to separate content zones, not to decorate.

### Dialog / Modal Option Cards (e.g. mode selector)

Selected state: colored border + soft colored background tint (e.g. orange border + `bg-orange-50` for practice mode). Unselected: white with gray border. Clear visual difference between chosen and not chosen.

---

## Progress Stepper

Used in session pages to show phase progression (Part 1 → Part 2 → Result, or Discovery → Contextualization → Production).

- **Completed step**: Filled green circle with white checkmark icon. Green connector line to next step.
- **Current step**: Filled primary blue (or teal) circle with step number, bold label below.
- **Future step**: Light gray outlined circle with step number, muted label below.

The stepper lives in the top-right of session headers — compact, not the hero of the page.

---

## Badges & Tags

Small, pill-shaped, clearly readable. Types:

| Badge type | Appearance |
|---|---|
| POS (NOUN/VERB/ADJ) | Solid colored pill — teal for NOUN, orange/amber for ADJECTIVE, purple/violet for VERB |
| Level (B2, C1) | Outlined amber/orange pill — warm, not alarming |
| Source (Hệ thống / Của tôi) | Soft gray or primary filled pill |
| Status (Thành công / success) | Small green text, no background |

---

## Buttons

### Primary CTA

Solid primary blue, `rounded-xl`, bold text, slightly rounded more than default. Sits alone as the obvious next action.

### Secondary / Navigation

Outlined or ghost. Doesn't compete with the primary CTA.

### "History / Lịch sử làm" action

Soft teal-green outline button — signals "view past work," not a primary action but more inviting than plain outline.

### Destructive

Red/rose. Only appears when user is about to do something irreversible. Never in a normal flow without confirmation.

---

## Illustrations & Icons

### Hero Illustrations (Overview pages)

Flat/semi-flat style. Educational imagery: open books, graduation caps, pencils, sparkles, speech bubbles. They live in the hero banner on the right side, adding warmth without dominating.

**Never** use illustrations inside session/task pages — they would distract from the work.

### Functional Icons

From Lucide React. Always paired with meaningful context (label, tooltip, or universally understood symbol). Icon size: `h-4 w-4` inline, `h-5 w-5` in buttons, `h-6 w-6` for section headers.

### Icon Containers (Feature cards, wordbook header)

Rounded square (`rounded-xl` or `rounded-2xl`), tinted background matching the skill/feature color, icon in the center. Gives icon visual weight without being heavy.

---

## Spacing & Breathing Room

The UI is generous with whitespace. Cramped = wrong.

- Between hero and first section: visually comfortable gap
- Between section heading and content: `space-y-4` minimum
- Inside cards: `p-4` to `p-6`
- Between cards in a grid: `gap-6`
- Page bottom: `pb-20` so content never sits at the very edge

---

## What to Avoid

- **Dark backgrounds** on content areas (dark mode support is fine, but don't design for it as the primary experience)
- **Multiple competing accent colors** on the same card or section
- **Illustrations inside task/session screens** — they belong only on overview pages
- **Heavy shadows** — `shadow-sm` is the default, `shadow-md` only on hover or modal surfaces
- **All-caps body text** — only acceptable in very small badges/labels
- **Gradient text on anything other than hero headings** — use solid primary blue for titles
- **Colored backgrounds on session-level cards** — keep those white/neutral
