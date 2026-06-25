# Scale COM Port Save Fix

**Date:** 2026-04-07
**Issue:** "Failed to save device" error on Settings page when saving a COM port

## Root Cause

Two problems:

1. **TypeORM relation mismatch** — `createScale`/`createCamera` passed the full `station: { station_id: 1 }` object directly to `repository.create()` without extracting it as a relation entity. TypeORM tried to cascade-save a new Station instead of linking by foreign key.

2. **No update endpoint existed** — Only `POST /configuration/scales` existed. When "Main Scale" (seeded) was being reconfigured, saving it again hit a duplicate name, and the only code path was insert.

3. **Generic error message** — The frontend catch block showed a hardcoded "Failed to save device" with no details.

## Files Changed

### Backend

| File | Change |
|------|--------|
| `backend/src/configuration/configuration.service.ts` | Fixed `createScale`/`createCamera` to properly extract `station` from payload and pass as relation entity; added `updateScale`, `deleteScale`, `updateCamera`, `deleteCamera` |
| `backend/src/configuration/configuration.controller.ts` | Added `PUT /configuration/scales/:id`, `DELETE /configuration/scales/:id`, `PUT /configuration/cameras/:id`, `DELETE /configuration/cameras/:id`; imported `Put`, `Delete` decorators |

### Frontend

| File | Change |
|------|--------|
| `frontend/src/api/client.ts` | Added `updateScale`, `deleteScale`, `updateCamera` to `configurationApi` |
| `frontend/src/components/SettingsView.tsx` | `handleSaveDevice` now checks `editingItem` and calls update vs create; Settings gear icon opens edit flow; added delete button for both scales and cameras; error alert now surfaces the actual error message |
