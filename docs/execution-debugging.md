# Lexora MVP Execution and Debugging Notes

## Current Project Shape

- Framework: Next.js `16.2.6` with the App Router in `app/`.
- UI: React `19.2.4`, Tailwind CSS `4`, Radix UI, and `lucide-react`.
- Data layer: Prisma schema exists in `prisma/schema.prisma`, but `lib/server/prisma.ts` currently provides a mock in-memory Prisma-like client.
- Auth state: client-side local storage through `lib/auth-context.tsx`; API routes exist for OTP and user sync.
- Important local rule: `AGENTS.md` says to read `node_modules/next/dist/docs/` before changing Next code. That folder is not present in the installed `next` package in this workspace.

## How To Run Locally

Use `npm.cmd` on this Windows machine because PowerShell blocks `npm.ps1`.

```powershell
npm.cmd install
npm.cmd run dev
```

Then open:

```text
http://localhost:3000
```

## Health Checks

After dependencies are correctly installed, run:

```powershell
npm.cmd run lint
npm.cmd run build
node node_modules\typescript\bin\tsc --noEmit
```

If `npm.cmd run lint` says `eslint` is not recognized, or `next build` fails with missing internal Next files, the dependency installation is incomplete.

## Verified Problems Found

1. `node_modules` is corrupted or incomplete.
   - `node_modules/.bin` is empty.
   - Next is missing internal files such as `next/dist/server/require-hook`.
   - ESLint fails because `next/dist/compiled/babel-packages` is missing.

2. PowerShell blocks the `npm` script shim.
   - Use `npm.cmd` instead of `npm`.

3. `app/cases/new/page.tsx` created cases with fields that did not match `CaseDetail`.
   - The case detail screen expects `client`, `openedOn`, `memory`, and `intelligence`.

4. `app/cases/page.tsx` assumed every case has `partyDetails`.
   - Existing and future data may only have `client`.

5. `app/documents/page.tsx` used `useEffect` without importing it.

6. `app/api/documents/upload/route.ts` used a wrong class-based API for `pdf-parse`.
   - `pdf-parse` exports a default **function**, not a class named `PDFParse`.
   - The correct usage is `await pdfParse(buffer)` which returns `{ text, numpages, ... }`.

## Fixes Applied

- Aligned new case creation with the current `CaseDetail` type.
- Added optional compatibility fields to `CaseDetail` for list/search and stored metadata.
- Made case search fall back from `partyDetails` to `client`.
- Imported `useEffect` in the documents page.
- Fixed PDF extraction: replaced wrong class instantiation `new PDFParse()` with correct function call `await pdfParse(buffer)`.

## Dependency Recovery Steps

If install keeps timing out, clean and reinstall from a normal terminal with enough time:

```powershell
Remove-Item -Recurse -Force node_modules
Remove-Item -Force package-lock.json
npm.cmd install
```

If you want to preserve the lockfile, skip deleting `package-lock.json`:

```powershell
Remove-Item -Recurse -Force node_modules
npm.cmd install
```

After that, confirm these exist:

```powershell
Get-ChildItem node_modules\.bin
Test-Path node_modules\next\dist\server\require-hook.js
```

## Features To Add Next

- Replace local-storage case storage with API routes backed by Prisma.
- Add real session authentication and server-side authorization for case, draft, and document routes.
- Add document deletion and re-analysis endpoints.
- Add validation with a schema library for all API inputs.
- Add toast/error UI for failed uploads, draft saves, and OTP failures.
- Add automated tests for auth, document upload, draft save, and case creation.

## Things To Remove Or Rework

- Remove mock in-memory database code once Prisma is connected.
- Remove client-side local-storage as the source of truth for cases.
- Avoid storing full extracted document text in the database without size limits and access controls.
- Remove hard-coded legal mock summaries from the documents page once server analysis is stable.
- Rework OTP storage; in-memory OTPs will reset on deploy and do not work across server instances.
