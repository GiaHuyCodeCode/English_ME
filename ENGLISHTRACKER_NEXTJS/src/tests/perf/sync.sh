#!/usr/bin/env bash
# sync.sh <ENGLISHTRACKER_NEXTJS> <scratch dir>: a scratch copy of the app with the preview harnesses routed past the login guard.
set -e
SRC=$1; DIR=$2; HERE=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$DIR"
rm -rf "$DIR/src"; cp -r "$SRC/src" "$DIR/src"
for f in package.json next.config.* tsconfig.json postcss.config.* tailwind.config.* public; do [ -e "$SRC/$f" ] && cp -r "$SRC/$f" "$DIR/" || true; done
[ -e "$DIR/node_modules" ] || ln -s "$SRC/node_modules" "$DIR/node_modules"
mkdir -p "$DIR/src/app/zz-dictation-preview" "$DIR/src/app/zz-arena-preview" "$DIR/src/app/zz-forms-preview"; cp "$HERE/forms-page.tsx" "$DIR/src/app/zz-forms-preview/page.tsx" 2>/dev/null || true
cp "$HERE/dictation-page.tsx" "$DIR/src/app/zz-dictation-preview/page.tsx"
cp "$HERE/arena-page.tsx" "$DIR/src/app/zz-arena-preview/page.tsx"
grep -q zz-dictation "$DIR/src/components/layout/AuthGuard.tsx" || sed -i 's/  const pathname = usePathname();/&\n  if (pathname?.startsWith("\/zz-")) return <>{children}<\/>;/' "$DIR/src/components/layout/AuthGuard.tsx"
