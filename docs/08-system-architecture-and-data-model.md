# ShotScript Studio — Complete Product Architecture & Data Model (v3)

## 1. Core Architectural Principle

ShotScript Studio is strictly organized around **three separated, interconnected domains**:

1. **Global Learning Catalogue (Domain 1)**
   - Permanent filmmaking education spanning all **6 disciplines**:
     - Cinematography (`src/data/cinematographyCatalogue.ts` + `src/data/cinemaVisuals.ts`)
     - Audio Design (`src/data/audioReferences.ts` — 169 references, 157 genuine WAV samples)
     - Lighting Design (`src/data/lightingLibrary.ts`)
     - Color Grading (`src/data/colorGradingLibrary.ts`)
     - Camera Movement (`src/data/cameraMovementLibrary.ts`)
     - Editing & Transitions (`src/data/editingLibrary.ts`)
   - Indexed centrally by `src/data/globalLearningCatalogue.ts`.
   - Shared across all projects and reference videos; never duplicated inside project records; remains identical when switching videos or using the app with zero videos uploaded.

2. **Unified Video Analysis Packages (Domain 2)**
   - Powered by `src/utils/unifiedVideoAnalysis.ts` (`getUnifiedVideoAnalysis`).
   - Analyzes each reference `ShotPackage` **once** and caches the resulting `VideoAnalysisPackage` by `(pkg.id, contentFingerprint)`.
   - Consumed simultaneously by Shot Breakdown, Style Guide, Stitch Notes, and the **Used in This Video** tab of all six Knowledge Libraries.
   - Connects every finding back to Domain 1 via stable `learningRefId` identifiers.
   - Enforces honest `observed` / `inferred` / `unknown` evidence classification; never fabricates exact physical camera bodies, lens serials, lighting fixtures, LUT filenames, or DAW settings.
   - Stores independent per-video human reviews and corrections in `VideoCorrectionsMap` keyed by `[videoId][findingId]`.

3. **Original Film Production Workspaces (Domain 3)**
   - Stored as independent `FilmProject` records (`src/types/studioEcosystem.ts`, `src/utils/studioMigrations.ts`).
   - Completely isolated from imported reference-video analyses.
   - Includes Story Development Studio (with English/Tamil/Tanglish support & Gemini assist), Storyboard & Previsualization Studio, Character & Continuity Studio, Production Planning Studio, AI Model Prompt Studio, Original Film Master Bible, and Film Assembly & Export Studio (10 deliverables).

## 2. Technology Stack & Configured AI Models

- **Frontend:** React 19, TypeScript 7, Tailwind CSS 4, Vite 8 (with `React.lazy` + `Suspense` route-level code splitting), Lucide React.
- **Backend:** Node.js + Express 4 (`server.ts`) with per-IP rate limiting, security headers, sanitization, and privacy-aware request logging.
- **AI (Google GenAI SDK, server-only via `GEMINI_API_KEY`):**
  - Video analysis: `gemini-3.5-flash-lite` (fallback `gemini-helium`)
  - AI Director Chat & Story Co-Writer: `gemini-helium` (fallback `gemini-3.5-flash-lite`)
  - English & Tamil TTS: `gemini-3.8-flash-lite-tts` (`v1beta`)
- **Cloud & Local Persistence:**
  - Firebase Auth (Google Sign-In, verified email enforced)
  - Cloud Firestore (`/users/{uid}/folders`, `packages`, `packages/{id}/revisions`, `favorites`, `filmProjects`, `assets`, `videoCorrections`)
  - Firebase Storage (`storage.rules`: `/users/{uid}/assets/{fileName}` & `/users/{uid}/videos/{fileName}`)
  - Browser LocalStorage (lightweight state) & IndexedDB (`shotscript-audio-library-db-v1`, `shotscript-studio-assets-db-v1` for local media binaries)

## 3. Backward-Compatible Schema Migration

- Legacy `shotscript-studio-packages-v1`, `shotscript-studio-packages-v2`, `style_and_continuity_bible`, and `ShotItem` records (including `attached_audio`, `keyframe_image_url`, `status`, and sparse `attributes`) are preserved safely by `normalizeShotPackage()` (`src/utils/shotLogic.ts`).
- `migrateFilmProject()`, `migrateVideoCorrections()`, and `migrateStudioAssets()` (`src/utils/studioMigrations.ts`) apply explicit defaults without overwriting existing user data.
