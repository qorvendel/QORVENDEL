# QORVENDEL Backend Operations, Backup & Recovery

## Database Architecture
- **Engine**: SQLite via Node.js built-in `node:sqlite` (`DatabaseSync`), WAL mode enabled (`PRAGMA journal_mode = WAL;`), foreign keys enforced (`PRAGMA foreign_keys = ON;`).
- **Default Path**: `./data/qorvendel.db` (configurable via `DB_PATH`).
- **Uploads Directory**: `./data/uploads` (configurable via `UPLOAD_DIR`), stored outside `dist/` and never served as static assets.

## Backup Procedure
Because SQLite runs in WAL mode, always back up using SQLite's online backup API or `sqlite3 .backup` rather than copying raw `-wal`/`-shm` files while writes are active:

```bash
# 1. Hot SQLite backup (safe while server is running)
sqlite3 ./data/qorvendel.db ".backup './backups/qorvendel-$(date +%F).db'"

# 2. Archive uploaded resume documents
tar -czf ./backups/uploads-$(date +%F).tar.gz ./data/uploads
```

## Recovery Procedure
1. Stop the Node.js server (`SIGTERM` triggers graceful HTTP close).
2. Move the corrupted database and WAL/SHM sidecar files aside:
   `mv ./data/qorvendel.db ./data/qorvendel.db.broken && rm -f ./data/qorvendel.db-wal ./data/qorvendel.db-shm`
3. Restore the latest verified backup:
   `cp ./backups/qorvendel-YYYY-MM-DD.db ./data/qorvendel.db`
4. Restore `./data/uploads` from the matching `uploads-YYYY-MM-DD.tar.gz` archive if needed.
5. Verify integrity before starting the server:
   `sqlite3 ./data/qorvendel.db "PRAGMA integrity_check;"`
6. Start the server (`npm start`).

## Admin Bootstrap
Set `ADMIN_SESSION_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `.env` (outside source control). On startup, if `admin_users` is empty and both `ADMIN_EMAIL` and `ADMIN_PASSWORD` are provided, a single initial `admin` account is seeded with an `scrypt` salted hash.
