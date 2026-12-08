# OCAI Awards 2026 — Frontend Design Brief

- **taste read**: `library/taste/references/tells.md`, `type.md`, `colour.md`, `layout.md`
- **design-system reference**:
  - **In-category (`cal`)**: Borrowed clean light-canvas clarity, crisp 64px top navigation bar, high-contrast form fields, and scannable status badges. Refused pure monochrome `#111111` buttons in favor of IdiaOne Events' deep plum brand ink.
  - **Out-of-category (`stripe`)**: Borrowed clear typographic scale separation and single-CTA focus per band. Refused pastel gradient mesh backdrops, multi-stop glows, and thin 300-weight display headers.
- **humanizer pass**: Completed across all headings, button labels, empty states, and helper text. No banned AI-copy verbs ("elevate", "unlock", "seamless", "supercharge"), no eyebrow kickers above headings, no `01/02/03` index markers, no generic "Get Started" / "Learn More" buttons.

---

## 1. Understanding Sheet
- **Product**: OCAI Awards 2026 – Nomination & Management System (Customer Nomination Portal + Admin Operations Console).
- **Audience**:
  1. **Nominees & Nominators** (individuals, parents/guardians nominating minors aged 8–17, community peers) browsing award categories, checking eligibility, submitting up to 2 distinct nominations, and tracking review status.
  2. **OCAI Jury & Administrators** reviewing submitted nominations, inspecting nominee & guardian details, recording acceptance/rejection remarks, managing award categories, and auditing registered users.
- **Context & Emotional Register**: Formal, trustworthy civic/cultural recognition — crisp editorial paper surfaces paired with a single ceremonial deep-plum hero band, grounded in IdiaOne Events' brand colors.

---

## 2. Visual Tokens (from `palette-lab.mjs --swatches "#4E1D34,#D4A24C,#FAF8F6"`)
| Token | Value | Role | Contrast on Ground |
| --- | --- | --- | --- |
| `--bg` | `#FCFAF9` | Primary page ground (light editorial paper) | — |
| `--surface` | `#F4EFF1` | Tone-stepped panels, form inputs, table headers | 1.07 step |
| `--surface-card` | `#FFFFFF` | Elevated content cards (tone-stepped, no drop-shadow clutter) | — |
| `--ink` | `#230D17` | Primary text & display headlines | 17.68:1 |
| `--muted` | `#665A5F` | Secondary text, helper labels | 6.1:1 |
| `--accent` | `#4E1D34` | Primary action CTA & active navigation | 13.03:1 |
| `--accent-ink` | `#FCFAF9` | Text on primary accent | 13.03:1 |
| `--gold` | `#926923` | Secondary ceremonial highlight (award badges, active year) | 4.8:1 |
| `--hero-bg` | `#1F0F16` | Ceremonial dark hero band | — |
| `--hero-ink` | `#FDFCFB` | Text on dark hero band | 18.01:1 |
| `--alert` | `#C23A2B` | Rejection & validation error states | 5.2:1 |
| `--success` | `#1E6B45` | Accepted nomination & active category states | 6.4:1 |

### Typography
- **Face**: `Hanken Grotesk` (weights 400, 500, 600, 700) via Google Fonts.
- **Scale**:
  - `--step-display`: `clamp(2.5rem, 1.5rem + 3.5vw, 4.25rem)` (line-height `1.02`, tracking `-0.03em`)
  - `--step-head`: `clamp(1.75rem, 1.25rem + 1.6vw, 2.5rem)`
  - `--step-lead`: `clamp(1.125rem, 1rem + 0.5vw, 1.375rem)`
  - `--step-body`: `1rem` (16px, line-height `1.55`)
  - `--step-small`: `0.875rem` (14px)
- **Tabular Figures**: `font-variant-numeric: tabular-nums` on all Nomination IDs (`OCAI-2026-XXXXXX`), counts, and dates.

---

## 3. Page & Component Architecture
1. **Top Navigation Bar**: Clean 64px bar with OCAI Awards 2026 wordmark, primary links (`Awards`, `Nominate`, `My Nominations`, or `Admin Console`), and user/logout action. Collapses cleanly into a mobile menu at `< 768px`.
2. **Public Award Listing (`/`)**:
   - Ceremonial deep-plum hero band (`#1F0F16`) introducing OCAI Awards 2026 with a direct jump to categories.
   - Live search input + active/all filter bar.
   - Responsive category grid displaying Award Title, Description, Eligibility Criteria, Active status, and a direct `Nominate for this award` button.
3. **Authentication (`/login`, `/register`)**:
   - Validated forms with inline field errors, password visibility toggle, and quick demo credentials note for testing.
4. **Customer Portal (`/nominate`, `/my-nominations`)**:
   - **Nomination Form**:
     - `Self` vs `Someone else` segmented selector (auto-fills user name/email/mobile when `Self` is selected).
     - Award Category selector (pre-selected when arriving from `Nominate Now`), Age Group selector (`8-17`, `18-25`, `26-40`, `41+`).
     - **Conditional Parent / Legal Guardian Section**: Smoothly appears and becomes required when `8-17` is selected.
     - Remaining category allowance indicator (`X of 2 categories used`).
   - **My Nominations**:
     - Table/card list showing `Nomination ID`, `Award Title`, `Nominee Name & Age Group`, `Submission Date`, `Status` (`Pending`, `Accepted`, `Rejected`), and `Admin Remarks`.
5. **Admin Portal (`/admin`, `/admin/nominations`, `/admin/awards`, `/admin/users`)**:
   - **Dashboard**: 5 KPI cards (Total Registered Users, Total Nominations, Pending, Accepted, Rejected) + quick links.
   - **Nomination Management**: Server-side search, status/category/ageGroup filters, pagination, full detail modal (including guardian details when applicable), and Accept/Reject + Admin Remarks form.
   - **Award Management**: Create/Edit category modal, eligibility criteria editor, and one-click Activate/Deactivate toggle.
   - **User Management**: Paginated user directory with search + User Details modal displaying all nominations submitted by that user.

---

## 4. Responsive & Motion Behavior
- **Breakpoints**: `1440px` (desktop 12-col / 3-col grids), `768px` (tablet 2-col grids, compact tables), `390px` (single-column stacked cards, horizontal-scroll tables, 44px touch targets).
- **Motion**: Restrained CSS transitions + optional `prefers-reduced-motion` support; zero decorative bounce or infinite loops.
