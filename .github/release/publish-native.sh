#!/usr/bin/env bash
# publish-native.sh <dir>...: publishes the lm9-opencode-native archives in the given artifact dirs, with a SHA256SUMS, as
# the prerelease cli-rs-v<version>, and tags the commit this run built. The notes are LM9_OPENCODE_RELEASE_NOTES and the
# lm9-opencode version included. gh uploads to a draft first, as published releases are immutable.
. "$(dirname "$0")/lib.sh"

assets=$(mktemp -d)
for dir in "$@"; do cp "$dir"/*.tar.gz "$assets/"; done
cd "$assets"
expected=$(printf "lm9-opencode-native-$LM9_OPENCODE_VERSION-%s.tar.gz\n" aarch64-apple-darwin aarch64-pc-windows-msvc \
  aarch64-unknown-linux-gnu aarch64-unknown-linux-musl x86_64-apple-darwin x86_64-pc-windows-msvc \
  x86_64-unknown-linux-gnu x86_64-unknown-linux-musl)
[ "$(LC_ALL=C ls)" = "$expected" ] || die "Unexpected archives: $(ls)"
sha256 -- *.tar.gz > SHA256SUMS
cat SHA256SUMS
if dry_run; then exit 0; fi

tag="cli-rs-v$LM9_OPENCODE_VERSION"
# gh would publish at an existing tag's commit instead of this run's.
if gh api "repos/$GH_REPO/git/ref/tags/$tag" > /dev/null 2>&1; then die "$tag already exists"; fi
printf '%s\n\nIncludes [lm9-opencode %s](https://github.com/%s/releases/tag/v%s).\n' "$LM9_OPENCODE_RELEASE_NOTES" \
  "$LM9_OPENCODE_SERVER_VERSION" "$GH_REPO" "$LM9_OPENCODE_SERVER_VERSION" > "$assets.md"
gh release create "$tag" --target "$GITHUB_SHA" --prerelease --latest=false --title "lm9-opencode-native $LM9_OPENCODE_VERSION" \
  --notes-file "$assets.md" -- *
