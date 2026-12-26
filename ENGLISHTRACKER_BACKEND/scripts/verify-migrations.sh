#!/usr/bin/env bash
# Applies every Flyway migration in order to a scratch PostgreSQL database and checks the gacha constraints.
# Needs a reachable PostgreSQL; connection comes from PGHOST/PGUSER/PGPASSWORD (defaults match docker-compose).
set -euo pipefail
export PGHOST="${PGHOST:-localhost}" PGUSER="${PGUSER:-englishtracker}" PGPASSWORD="${PGPASSWORD:-englishtracker_secret}"
DB=et_migration_check
ROOT="$(cd "$(dirname "$0")/../src/main/resources/db" && pwd)"
psql -qd postgres -c "DROP DATABASE IF EXISTS $DB" -c "CREATE DATABASE $DB"
trap 'psql -qd postgres -c "DROP DATABASE IF EXISTS '$DB'"' EXIT
# The schema (every server) and the English content, in version order as the English server applies them.
for f in $(find "$ROOT/migration" "$ROOT/migration-en" -name 'V*.sql' -printf '%f %p\n' | sort -V | cut -d' ' -f2-); do
  psql -qd "$DB" -v ON_ERROR_STOP=1 -f "$f" >/dev/null
done
psql -qd "$DB" -v ON_ERROR_STOP=1 <<'SQL'
DO $$
DECLARE sid uuid; uid uuid;
BEGIN
  INSERT INTO users (username, role, pin_or_password_hash) VALUES ('migration-check', 'student', repeat('x', 24)) RETURNING id INTO uid;
  INSERT INTO students (user_id, name, avatar) VALUES (uid, 'Migration Check', 'A') RETURNING id INTO sid;
  INSERT INTO coin_ledger (student_id, delta, reason, ref_key) VALUES (sid, 10, 'test', 'k1');
  BEGIN
    INSERT INTO coin_ledger (student_id, delta, reason, ref_key) VALUES (sid, 10, 'test', 'k1');
    RAISE EXCEPTION 'duplicate ref_key was accepted';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;
  BEGIN
    INSERT INTO hero_cards (student_id, hero_id, star) VALUES (sid, 'h', 5);
    RAISE EXCEPTION 'star 5 was accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
END $$;
SQL
test "$(psql -Atqd "$DB" -c 'SELECT count(*) FROM gacha_config')" = 1
echo "migrations ok"
