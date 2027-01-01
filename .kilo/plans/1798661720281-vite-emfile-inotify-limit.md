# Fix: `EMFILE: too many open files, watch ...` when running Vite dev server

## Context / diagnosis

- `yarn dev` (`vite`) crashes with `EMFILE` (errno -24) on the `watch` syscall while Vite/chokidar starts file watching.
- Verified on this machine (2026-12-30):
  - `fs.inotify.max_user_instances` = **128** (low default) ← root cause
  - `fs.inotify.max_user_watches` = 65536 (fine)
  - `Max open files` soft/hard = 1048576 (fine, not an fd-limit problem)
- On Linux, `watch()` fails with `EMFILE` when the **per-user inotify instance limit** is exhausted. Each chokidar/vite instance, IDE, and dev process consumes one inotify instance; 128 fills up quickly with multiple dev servers / editors / stale node processes.
- Not a bug in the repo's `vite.config.ts`; no source-code changes needed.

## Plan

1. (Optional cleanup) Kill stale node/vite dev servers that may be holding inotify instances:
   - `ps aux | grep -E 'vite|node'` → kill leftover dev servers (e.g. old `vite` processes not attached to a terminal).
2. Raise the inotify instance limit immediately (requires sudo):
   - `sudo sysctl fs.inotify.max_user_instances=1024`
3. Persist across reboots (requires sudo):
   - Create `/etc/sysctl.d/90-inotify.conf` containing:
     ```
     fs.inotify.max_user_instances=1024
     ```
   - Optional: also raise `fs.inotify.max_user_watches=524288` for large monorepos (already adequate at 65536 here; skip unless it recurs).
4. Re-run the dev server: `yarn dev` (or `yarn vite`) from `/home/xeron/Haki/biponi/prior/admin-fe`.

## Validation

- `sysctl fs.inotify.max_user_instances` → 1024
- `yarn dev` starts without the EMFILE stack trace; HMR watching works (edit a file → reload).

## Risks / notes

- Steps 2–3 are machine-level (sudo), not project files; safe and common for JS dev workstations (1024 instances is the commonly recommended value).
- If the error recurs even at 1024, look for a process leaking inotify instances (`find /proc/*/fd -lname 'anon_inode:inotify' | wc -l` and per-PID breakdown) — out of scope unless it recurs.
- No repo changes; nothing to commit.
