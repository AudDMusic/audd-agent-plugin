#!/bin/sh
# Refresh the skill from https://docs.audd.io/skill.md. Run from the repository root.
# The two copies are replaced only when the downloaded guide passes the frontmatter check (needs Node.js).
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
