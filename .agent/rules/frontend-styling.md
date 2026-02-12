---
trigger: always_on
---

# Front-end Architecture & Styling Rules

## 1. Zero Hard-coding Policy
- **Colors:** STRICTLY PROHIBITED to use HEX, RGBA, or HSL (e.g., #FFFFFF). Use theme variables or Tailwind palette.
- **Typography:** - NO arbitrary sizes like `text-[13px]`, `leading-[20px]`. 
    - NO custom tracking/letter-spacing (e.g., `tracking-[0.1em]`). 
    - Use standard Tailwind utility classes only (e.g., `text-sm`, `leading-relaxed`, `tracking-tight`).
- **Shadows:** Use standard utility classes only. No custom `shadow-[...]`.
- **Exceptions:** Absolute positioning (`top`, `left`) or unique fixed dimensions (`w-[440px]`) are allowed only when necessary for specific layouts.

## 2. Component Variant & State Strategy
- **Semantic Variants:** For common components (Button, Card, Badge, etc.), ALWAYS implement and use variants: `default`, `info`, `success`, `warning`, `destructive/error`.
- **Automatic Extension:** If a ShadcnUI component lacks a semantic variant, you MUST update the `cva` definition in the component's file (e.g., `components/ui/button.tsx`) before using it.
- **Shared Props:** Implement `startIcon` and `endIcon` within component definitions (e.g., Button) to ensure consistent spacing and prevent repetitive manual icon placement.
- **Centralized Logic:** NEVER style states manually in page files. Always use `<Component variant="success">`.

## 3. Feedback & Interaction (Dialog vs Alert)
- **Avoid Simple Alerts:** Minimize the use of the basic `Alert` component.
- **Prefer Dialogs:** Use `Dialog` or `AlertDialog` from ShadcnUI for important feedback or confirmations.
- **Customizable Dialog States:** You MUST extend the `Dialog` / `AlertDialog` content to support semantic variants (`info`, `success`, `warning`, `error`). 
    - Styling (icons, borders, or header colors) should change automatically based on the chosen variant.
- **Consistency:** Ensure a "Success Dialog" looks the same across the entire application by modifying the UI component once.

## 4. Theming & Dark Mode
- **ShadcnUI First:** Priority 1 is always CSS variables (e.g., `bg-background`, `text-primary`).
- **Tailwind Palette:** Priority 2 (e.g., `bg-amber-400`) only if system variables are insufficient.
- **Dark Mode Mandatory:** Every element MUST have a `dark:` variant. Verify contrast and visibility in both modes before outputting code.

## 5. Clean Code Workflow
- **S.O.T (Single Source of Truth):** All UI-related style changes must happen in the `components/ui/` folder.
- **Verification:** Before delivering code, scan for raw color codes, custom tracking, or inline state styling. If found, refactor into the component's variant.