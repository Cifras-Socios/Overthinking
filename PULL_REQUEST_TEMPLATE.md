# Production Readiness Hardening

## Description
This PR implements critical production readiness hardening tasks for Overthinking API. It addresses multiple issues identified in the production readiness report.

## Changes Made

### Critical Fixes
- ✅ **Rate Limiting**: Added `@nestjs/throttler` for API request rate limiting (100 req/min)
- ✅ **JWT Blacklist**: Implemented token revocation via Redis cache on logout
- ✅ **Audio Transcription Queue**: Moved audio transcription to a BullMQ queue with retries (3 attempts, exponential backoff)
- ✅ **Audio File Validation**: Added validation for size (max 20MB), duration (max 3600 sec), and MIME type using `file-type` library
- ✅ **Plan Limit Fix**: Adjusted free plan transcription limit from 0 to 60 minutes

### Improvements
- ✅ **Health Checks**: Added `/api/health` endpoint using `@nestjs/terminus`
- ✅ **Response Compression**: Added `compression` middleware to reduce response sizes
- ✅ **Env Var Validation**: Added Zod schema to validate all required environment variables
- ✅ **CORS Hardening**: Improved origin validation with safe defaults
- ✅ **Unit Tests**: Added unit tests for `AuthService` and `AudioService`

## Key Files Modified/Created
- `PRODUCTION_READINESS_REPORT.md`: New report detailing all issues and solutions
- `apps/api/src/app.module.ts`: Added rate limiting, cache, BullMQ, health checks
- `apps/api/src/common/health.controller.ts`: New health check endpoint
- `apps/api/src/main.ts`: Added compression and improved CORS
- `apps/api/src/modules/auth/auth.service.ts` & `jwt-auth.guard.ts`: JWT blacklist implementation
- `apps/api/src/modules/audio/audio.processor.ts`: New audio queue processor
- `apps/api/src/modules/audio/audio.service.ts`: Audio validation + queuing
- `apps/api/src/modules/audio/audio.module.ts`: Added BullMQ queue registration
- `apps/api/src/modules/auth/auth.service.spec.ts` & `audio.service.spec.ts`: Unit tests
- `dev/forgeflow/project-state.json`: Updated progress tracking

## How to Test
1. Start the app with Docker Compose
2. Test login/logout to verify JWT blacklist
3. Upload an audio file to test transcription queue
4. Check `/api/health` for status
5. Run unit tests: `cd apps/api && pnpm test`

## Checklist
- [x] Rate Limiting
- [x] JWT Token Blacklist
- [x] Audio Queue
- [x] Audio Validation
- [x] Health Checks
- [x] Response Compression
- [x] Env Var Validation
- [x] Plan Limit Fix
- [x] Unit Tests
- [ ] CI/CD Pipeline (pending)
- [ ] Logging/Monitoring (pending)
- [ ] Backups (pending)
