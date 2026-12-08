# MJ-2 follow-up — consistent local backup snapshot

Date: 2026-12-09

## Finding

The original backup export read six IndexedDB tables using independent `toArray()` calls inside `Promise.all`. Those reads were not explicitly scoped to one Dexie transaction. If a write occurred while export was running, the downloaded JSON could combine records observed at different moments.

## Change

- Add `getLocalBackupSnapshot` to read questions, attempts, mistakes, study tasks, sync queue and knowledge-tree nodes inside one readonly Dexie transaction.
- Change the backup UI to serialize that single snapshot.
- Add a database test covering all six included stores.

This is a consistency improvement only. It does not change the deletion scope, restore format, or sync semantics.

## Deliberately unresolved

The sync queue currently has no active cloud consumer. The relationship between a user-requested local history purge and future remote tombstones/replay must be settled in the M4 sync contract before sync is implemented. This follow-up does not silently delete queue records or invent remote deletion semantics.

## Validation

Pending GitHub Actions on the follow-up branch. Do not treat this documentation as evidence that tests have passed. Android real-device acceptance remains separate.
