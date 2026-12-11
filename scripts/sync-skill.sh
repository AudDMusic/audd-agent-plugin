#!/bin/sh
# Refresh the skill from https://docs.audd.io/skill.md. Run from the repository root.
set -eu
curl -fsS https://docs.audd.io/skill.md -o skills/audd/SKILL.md
cp skills/audd/SKILL.md plugins/audd-cli/skills/audd/SKILL.md
