#!/usr/bin/env bash
# perf.sh <source tree (ENGLISHTRACKER_NEXTJS)> <throwaway worktree dir> <port>: builds the arena harness and serves it.
set -e
SRC=$1; DIR=$2; PORT=$3; HERE=$(cd "$(dirname "$0")" && pwd)
APP=$DIR/ENGLISHTRACKER_NEXTJS
[ -d "$DIR" ] || git -C "$SRC" worktree add --detach "$DIR" origin/main
[ -e "$APP/node_modules" ] || powershell -NoProfile -Command "New-Item -ItemType Junction -Path '$(cygpath -w "$APP")\node_modules' -Target '$(cygpath -w "$HERE/../../../node_modules")' | Out-Null"
[ "$SRC/src" -ef "$APP/src" ] || { rm -rf "$APP/src"; cp -r "$SRC/src" "$APP/src"; }
mkdir -p "$APP/src/app/zz-arena-preview"; cp "$HERE/arena-page.tsx" "$APP/src/app/zz-arena-preview/page.tsx"
grep -q zz-arena "$APP/src/components/layout/AuthGuard.tsx" || sed -i 's/  const pathname = usePathname();/&\n  if (pathname === "\/zz-arena-preview") return <>{children}<\/>;/' "$APP/src/components/layout/AuthGuard.tsx"
powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort $PORT -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id \$_.OwningProcess -Force }" || true
cd "$APP"; rm -rf .next; npx next build > build.log 2>&1 || { tail -30 build.log; exit 1; }
(npx next start -p $PORT > serve.log 2>&1 &)
for i in $(seq 1 60); do curl -s -o /dev/null --retry 3 --retry-connrefused --retry-delay 1 http://localhost:$PORT/zz-arena-preview && break; done
echo "serving $PORT"
