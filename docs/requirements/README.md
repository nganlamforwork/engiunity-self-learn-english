# Project Requirements

This folder contains **product-level requirements** for the **Engiunity** project — an **English Self-Learning website with AI**. These documents describe **the application we want** — from the perspective of PO (Product Owner), BU (Business), and PM (Product Manager) — **before** creating backlog items, tickets, or development cards.

**Product owner:** Le Vu Ngan Lam — nganlamforwork@gmail.com

## Pricing model

**The application is free.** Users must provide their own **Google AI API key** to use AI features (vocabulary generation, writing evaluation, speaking feedback, etc.). There are no paid plans or free credits from the platform — users bring their own key and control their AI costs. See [AI Integration](./ai-integration/README.md) for API key setup, multiple keys, usage tracking, and limits.

## Feature index

| File                       | Feature         | Summary                                                                                                                 |
| -------------------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------- |
| [01-auth.md](01-auth.md)   | Authentication  | Login, refresh token, current user (me).                                                                                |
| [02-user.md](02-user.md)   | User management | Register, list, view, update, delete, change password.                                                                  |
| [03-admin.md](03-admin.md) | Admin           | Roles (USER, ADMIN, SUPERADMIN) defined; admin-only access; manage users; SUPERADMIN can create and delete ADMIN users. |

## Purpose

- **Different from [PROJECT_DOCUMENTATION.md](../PROJECT_DOCUMENTATION.md)**
  - _Documentation_ describes the **current** application (what exists, architecture, design).
  - _Requirements_ describe the **desired** application (what we want, from a product/business view).

- **Use this folder to:**
  - Define and agree on features and scope with stakeholders.
  - Write user stories, acceptance criteria, and out-of-scope items.
  - Feed into backlog refinement, epics, and tickets later.

## How to use

- Each file is a **feature area** (e.g. Auth, User).
- Add new feature files when you want to describe a new area (e.g. `03-orders.md`, `04-notifications.md`).
- When ready to develop, use these requirements to create backlog items, tickets, or cards in your tool (Jira, Linear, GitHub Projects, etc.).

## Naming

- `NN-<feature-name>.md` (e.g. `01-auth.md`, `02-user.md`) so they stay ordered and easy to find.

## Contents of each requirement doc

Typical sections (adjust per feature):

- **Goal / Problem** — Why we want this feature.
- **User stories** — As a &lt;role&gt;, I want &lt;capability&gt; so that &lt;benefit&gt;.
- **Acceptance criteria** — Conditions that must be met for the feature to be “done”.
- **Scope / Out of scope** — What is in and what is explicitly not in this feature.
- **Notes** — Assumptions, dependencies, or references (e.g. to design docs).

You can extend with: personas, success metrics, non-functional requirements, or links to designs — whatever your PO/PM process uses.
