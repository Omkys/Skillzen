# DomainTrain prototype

## Goal
Build a polished, interactive DomainTrain prototype for healthcare-focused workforce training, using frontend mock data and state only. No production authentication, backend, AI service, or payment integration.

## Build
- Replace the template home screen with the signed-in enterprise workspace: responsive navigation, shared search, notifications, profile, and a role switcher for all six prototype roles.
- Create a coherent mock-data model for institutions, courses, enquiries, proposals/contracts, employees, assignments, reminders, certificates, and audit history.
- Make core workspace views navigable and role-aware: overview, institution enquiries and commercial workflow, content factory/review/catalogue/lifecycle, institution people and assignments, compliance/reminders, learner courses/quizzes/certificates, billing, support, and audit.
- Connect the main demo lifecycle with frontend state: draft and review course content, approve and publish, create institution enquiry/proposal, prevent access activation until signed and payment confirmed, assign training with a 42-day default, record completion/quiz results, and surface overdue/renewal states.
- Include a public-facing entry/registration experience and an in-app registration form with confirmation; keep all actions clearly demonstrative and mock-only.
- Establish a restrained enterprise design system in the global stylesheet and add page-specific metadata for the home route.

## Technical approach
Use the existing TanStack Start and shadcn setup, Lucide icons, responsive Tailwind utilities, and browser-local React state. Keep shared demo records and workflow rules in small frontend modules so the role views stay consistent. Add focused tests for the specified 42-day default and 80% quiz passing threshold.

## Validation
Run focused tests, inspect the build/preview diagnostics, and verify key role-switch and workflow interactions in the running app at desktop and mobile widths.
