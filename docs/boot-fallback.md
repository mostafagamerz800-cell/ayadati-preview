# The boot blocker: what hangs, and the fix

## Measured on the deployed bundle (2026-12-31)

Traced a local copy of `assets/app-33c57e374b.js` with logs around the three places that matter.

| probe | result |
| --- | --- |
| `Zi(ET, cb)` — the app's `onAuthStateChanged` | **never fires**. This is why `#loading-screen` stays for ever. |
| `bO()` — the `site-presence` anonymous helper | starts, then stalls in `await Ji(n, is)` (persistence init on the second app). |
| heartbeat disabled so `bO()` never runs | auth callback **still never fires**. So the presence helper is not the cause. |
| standalone SDK test (`getAuth` + `onAuthStateChanged` on the same project, same browser) | fires within 3 s with `null`. So the environment and the project are fine. |

Conclusion: the app's own auth instance never reports its first state. `App.tsx` renders `LoadingScreen` while `useAuth().loading` is true, and `loading` only clears inside the `onAuthStateChanged` callback (`src/context/AuthContext.tsx`, the PILOT branch at ~line 150 and the default branch at ~line 184). No callback, no render, for every visitor, signed in or out.

## The fix: a fallback, not a repair

The app must not depend on that callback to draw. Two edits, one in source and one in the deployed bundle.

### 1. Source (`src/context/AuthContext.tsx`) — survives the rebuild

In the auth-state `useEffect`, before the `onAuthStateChanged` subscription:

```ts
// If the SDK never reports its first state, the app must still draw.
const bootFallback = setTimeout(() => {
  if (isMounted) setLoading(false);
}, 4000);
```

and in the cleanup `return () => { clearTimeout(bootFallback); isMounted = false; unsubscribe(); };`

### 2. Deployed bundle — until a rebuild

Find the provider that holds `const [loading, setLoading] = useState(true)` (the object whose value carries `loading:`), and add the same 4 s timer that calls its setter with `false`. Verify by loading `/#/doctor`, `/#/portal`, `/#/join` signed out and confirming the app's own screen appears instead of `#loading-screen`, and that a signed-in session still lands on its own route.

## Rules for this patch

- Every patch to the deployed bundle is written down here with its before/after, because a rebuild from source drops it silently.
- The fallback must never misroute a signed-in doctor: it only stops waiting, it does not change the route.
