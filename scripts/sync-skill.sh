#!/bin/sh
# Refresh the `audd` skill from https://docs.audd.io/skill.md and copy both skills into plugins/audd-cli.
# Run from the repository root. The `audd-recognize-files` skill is written here, in skills/audd-recognize-files/.
# A copy is replaced only when its source passes the frontmatter check (needs Node.js).
set -eu
new=skills/audd/SKILL.md.new
curl -fsS https://docs.audd.io/skill.md -o "$new"
if ! node scripts/check-skill-frontmatter.mjs "$new"; then
  rm -f "$new"
  echo "The skill was not updated." >&2
  exit 1
fi
mv "$new" skills/audd/SKILL.md
cp skills/audd/SKILL.md plugins/audd-cli/skills/audd/SKILL.md
node scripts/check-skill-frontmatter.mjs skills/audd-recognize-files/SKILL.md
mkdir -p plugins/audd-cli/skills/audd-recognize-files
cp skills/audd-recognize-files/SKILL.md plugins/audd-cli/skills/audd-recognize-files/SKILL.md
