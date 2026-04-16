# Tech Stack Reference

## Backend — Spring Boot 3.4.1 (Java 23)

### Core
| Dependency | Version | Role |
|-----------|---------|------|
| Spring Boot Parent | 3.4.1 | BOM, auto-config |
| Spring Web | via Boot | REST API, embedded Tomcat |
| Spring Security | via Boot | Auth, CORS, method security |
| Spring Security OAuth2 Client | via Boot | Google OAuth2 login |
| Spring Data JPA | via Boot | MySQL ORM |
| Spring Data MongoDB | via Boot | MongoDB document access |
| Spring Mail | via Boot | Email (password reset, notifications) |
| Java | 23 | Runtime — use modern features (records, sealed classes, pattern matching) |

### Persistence
| Dependency | Version | Role |
|-----------|---------|------|
| MySQL Connector/J | via Boot | JDBC driver |
| Flyway | 10.15.0 | SQL migration versioning |
| MongoDB Driver | via Boot | Document DB client |

### Security & Tokens
| Dependency | Version | Role |
|-----------|---------|------|
| JJWT API | 0.12.6 | JWT builder/parser |
| JJWT Impl | 0.12.6 | JWT implementation |
| JJWT Jackson | 0.12.6 | JWT JSON serialization |

### Utilities
| Dependency | Version | Role |
|-----------|---------|------|
| Lombok | via Boot | Boilerplate reduction (@Data, @Builder, @Slf4j) |
| MapStruct | 1.6.2 | Compile-time DTO <-> Entity mapping |
| Springdoc OpenAPI | 2.8.6 | Swagger UI + OpenAPI 3.0 spec at `/swagger-ui.html` |
| Spring Dotenv | 4.0.0 | Load `.env` file into Spring environment |
| AWS S3 SDK | 2.28.0 | Used for Cloudflare R2 (S3-compatible API) |

---

## Frontend — Next.js 15.1.4 + React 19

### Core
| Package | Version | Role |
|---------|---------|------|
| next | 15.1.4 | App Router, SSR/SSG, Turbopack |
| react | 19.0.0 | UI framework |
| react-dom | 19.0.0 | DOM rendering |
| typescript | 5 | Type safety |

### UI & Styling
| Package | Version | Role |
|---------|---------|------|
| tailwindcss | 3.4.1 | Utility-first CSS |
| @radix-ui/* | various | Accessible, headless UI primitives |
| lucide-react | latest | Icon library |
| framer-motion | 12.11.1 | Animations and transitions |
| sonner | 2.0.3 | Toast notifications |
| clsx | 2.1.1 | Conditional classNames |
| tailwind-merge | 2.6.0 | Merge Tailwind classes without conflicts |

### Forms & Validation
| Package | Version | Role |
|---------|---------|------|
| react-hook-form | 7.54.2 | Performant form management |
| zod | 3.24.1 | Schema validation (used with RHF via @hookform/resolvers) |
| @hookform/resolvers | latest | Zod adapter for RHF |

### State Management
| Package | Version | Role |
|---------|---------|------|
| @reduxjs/toolkit | 2.5.0 | Redux with opinionated setup |
| react-redux | 9.2.0 | React bindings for Redux |
| redux-persist | 6.0.0 | Persist Redux state to localStorage |
| zustand | 5.0.10 | Lightweight state for component-level needs |
| @tanstack/react-query | 5.90.20 | Server state: caching, refetching, mutations |

### HTTP & Auth
| Package | Version | Role |
|---------|---------|------|
| axios | 1.7.9 | HTTP client with interceptors |
| jwt-decode | 4.0.0 | Decode JWT payload client-side |
| js-cookie | 3.0.5 | Cookie management |

### Rich Text & Export
| Package | Version | Role |
|---------|---------|------|
| lexical | 0.30.0 | Advanced rich text editor |
| @lexical/react | 0.30.0 | Lexical React bindings |
| @react-pdf/renderer | 4.1.6 | Export writing attempts as PDF |
| react-to-print | 3.0.4 | Print React components |

### Data & Utilities
| Package | Version | Role |
|---------|---------|------|
| date-fns | 3.6.0 | Date formatting and manipulation |
| papaparse | 5.5.3 | CSV parsing |
| embla-carousel-react | 8.5.2 | Carousel component |
| react-resizable-panels | 2.1.9 | Resizable split panes |
| polished | 4.3.1 | CSS-in-JS utilities |

### Developer Tools
| Package | Version | Role |
|---------|---------|------|
| eslint | latest | Linting |
| eslint-plugin-unused-imports | latest | Detect unused imports |
| knip | 5.82.1 | Detect unused code and exports |
| @tanstack/react-query-devtools | 5.x | React Query inspector |

---

## Infrastructure

| Service | Version | Role |
|---------|---------|------|
| Docker | — | Containerization |
| Docker Compose | — | Local multi-service orchestration |
| MySQL | 8.0 | Relational data (users, profiles) |
| MongoDB | latest | Document data (sessions, tasks, logs) |
| Cloudflare R2 | — | S3-compatible image storage (primary) |
| Bunny CDN | — | Alternative image storage / CDN |
| Google OAuth2 | — | Social login provider |
| Google Gemini | — | AI completions (BYOK) |
