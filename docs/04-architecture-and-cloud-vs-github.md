# 04. Architecture: GitHub vs. Cloud Storage (Firestore)

Many students ask: **"If I run this app from my GitHub repository, why won't a new video I analyze automatically save inside GitHub?"**

## The Short Answer
- **GitHub stores your source code** (the blueprint of the app—React components, Express server, documentation). When the app runs in a browser or cloud host, it is **read-only** with respect to GitHub.
- **Firebase Cloud Firestore stores your live user data** (every new video you analyze, folders you create, shot edits, statuses, revision snapshots, and favorites).

```
  GITHUB REPOSITORY (Code)                 FIREBASE FIRESTORE (Your Data)
  ========================                 ==============================
  /src/App.tsx                             /users/{yourId}/folders/{id}
  /server.ts                               /users/{yourId}/packages/{id}
  /docs/*.md                               /users/{yourId}/packages/{id}/revisions/{id}
  /src/data/lockerPackage.ts               /users/{yourId}/favorites/{id}
         |                                                |
         v                                                v
  Changes ONLY when YOU                    Saves AUTOMATICALLY while you
  edit code & git push.                    use the studio on any device!
```

## What Happens If I Clear Browser Data?
- **Without signing in (Local Browser Mode):** Edits stay in browser `localStorage`. Clearing browser data resets back to the built-in *Locker* film.
- **After clicking "Sign in for Cloud Sync" (Google Sign-In):** Every video package, folder, edit, snapshot, and favorite syncs to your private Firebase Firestore vault. Clearing browser data or opening the app on a brand-new laptop reloads your entire repository automatically!

## Security & Privacy
Your Firestore database is locked down by strict security rules in `/firestore.rules`:
1. **Default-Deny:** Every unmatched database path is blocked.
2. **Owner-Only Isolation:** Only your verified Google account (`request.auth.uid == userId`) can read or write your folders, packages, revisions, or favorites.
3. **Immutable Snapshots:** Saved revision snapshots cannot be tampered with once created.
