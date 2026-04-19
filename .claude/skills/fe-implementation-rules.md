---
trigger: always_on
---

# Front-end Architecture & Styling Rules

## 1. Zero Hard-coding Policy
- **Colors:** STRICTLY PROHIBITED to use HEX, RGBA, or HSL (e.g., `#FFFFFF`, `rgba(0,0,0,0.5)`). Use theme variables or Tailwind’s default palette.
- **Typography:**
    - NO arbitrary sizes (e.g., `text-[13px]`).
    - NO custom line-height/leading (e.g., `leading-[22px]`).
    - NO custom tracking/letter-spacing (e.g., `tracking-[0.1em]`).
    - Use standard Tailwind utility classes only (e.g., `text-sm`, `leading-relaxed`).
    - **Avoid `tracking-tight` unless genuinely needed** (e.g., large display headings `text-3xl+` where tight spacing aids readability). Do NOT add it to body text, card titles, or labels by default.
    - **Avoid overusing `uppercase`**. Reserve it for rare, intentional emphasis — e.g. a single status badge or a section divider label. Never apply it to card titles, descriptions, or any running text. When in doubt, leave text in its natural case.
- **Shadows:** Use standard utility classes (`shadow-sm`, `shadow-md`, etc.). No custom `shadow-[...]`.
- **Exceptions:** Absolute positioning (`top`, `left`) or fixed dimensions (`w-[440px]`) are allowed only when strictly necessary for unique layout requirements.

## 2. Component Variant & State Strategy
- **Semantic Variants:** For common components (Button, Card, Badge, Alert, etc.), ALWAYS implement and use variants: `default`, `info`, `success`, `warning`, and `destructive/error`.
- **Automatic Extension:** If a ShadcnUI component lacks a required semantic variant, you MUST update the `cva` (Class Variance Authority) definition in the component file (e.g., `components/ui/button.tsx`) before using it.
- **Shared Props:** Implement `startIcon` and `endIcon` props within component definitions to ensure consistent icon spacing and prevent repetitive manual styling.
- **Centralized Logic:** NEVER style states manually in page files. Always use `<Component variant="success">`.

## 3. Forms & Validation
- **Library Standards:** ALL forms must be implemented using **React Hook Form**.
- **Schema Validation:** Use **Zod** for all form schemas. Define the schema outside the component or in a dedicated `schema.ts` file if it is complex.
- **Type Safety:** Always infer types from the Zod schema using `z.infer<typeof schema>` to maintain strict TypeScript compliance.
- **Integration:** Use the `@hookform/resolvers/zod` to connect Zod with React Hook Form.

## 4. Interaction, Dialog & Loading
- **Avoid Simple Alerts:** Minimize the use of the basic `Alert` component for critical feedback.
- **Prefer Dialogs:** Use `Dialog` or `AlertDialog` for important confirmations or status updates.
- **Customizable Dialog States:** Extend `Dialog` content to support semantic variants (`info`, `success`, `warning`, `error`). Styling (icons, borders, or header colors) should change automatically based on the chosen variant.
- **Loading Strategy:** - Use built-in loading states (e.g., a `loading` prop in the Button component).
    - For large content areas, use **Skeletons** or **Loading Blocks** (placeholders) flexibly to ensure a smooth UX.

## 5. Theming, Dark Mode & Responsiveness
- **Dark Mode Mandatory:** Every element MUST have a `dark:` variant. Verify contrast and visibility in both modes before outputting code.
- **Theming Logic:** Always use ShadcnUI CSS variables (e.g., `bg-background`, `text-foreground`) to ensure seamless theme switching.
- **Responsive First:** Prioritize a Mobile-first approach. Use Tailwind breakpoints (`sm:`, `md:`, `lg:`, `xl:`) effectively.

## 6. Component-First Development
- **Reuse Before Building:** Before writing any new UI element, check `components/ui/` (ShadcnUI primitives) and `components/common/` (custom shared components) first. Only create a new component when nothing suitable exists.
- **Prefer Existing Components:** Use `Button`, `Badge`, `Card`, `Tabs`, `Dialog`, `Tooltip`, `PageBanner`, `PageHeader`, `LoadingBlock`, etc. Do not re-implement what is already there.
- **Extend, Don't Duplicate:** If an existing component almost fits but lacks a variant or prop, extend it via `cva` or a new prop — do not copy-paste and restyle ad hoc.
- **No Raw HTML for UI Primitives:** Never use raw `<button>`, `<input>`, `<select>`, or `<dialog>` tags in page/feature files. Always use the component library equivalent.

## 7. Section Heading Consistency
When a page contains multiple sections, all section titles and subtitles **must use the same style** throughout that page. Do not mix heading sizes, weights, or subtitle colors across sections.

**Standard section heading pattern:**
```tsx
<div className="space-y-1">
  <h2 className="text-2xl font-bold">{title}</h2>
  <p className="text-muted-foreground">{subtitle}</p>
</div>
```

- Title: always `text-2xl font-bold` (or `text-3xl font-bold` if the page is content-heavy — pick one and stick to it)
- Subtitle: always `text-muted-foreground`, same size (`text-sm` or default) across all sections
- Spacing wrapper: always `space-y-1` or `space-y-2` — do not mix
- **Never** use `text-xl`, `text-3xl`, `font-black`, or `font-medium` for section titles on the same page that also uses `text-2xl font-bold`

## 8. Clean Code Workflow
- **S.O.T (Single Source of Truth):** All UI-related styling must be encapsulated within the `components/ui/` directory.
- **Verification Protocol:** Before delivering code, scan for:
  - Raw color codes or arbitrary CSS values
  - Custom tracking/leading/font-size (e.g., `text-[13px]`, `leading-[22px]`)
  - Inline state styling instead of component variants
  - Raw HTML elements instead of component library equivalents
  - Missing `dark:` variants
  - Forms not using React Hook Form + Zod
- **Refactor Policy:** If any violation is found, refactor it into the appropriate component variant or standard library immediately.