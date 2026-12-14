// Checks the frontmatter of the skill the way the tools that load it read it. They take `name` and
// `description` from the frontmatter, and several of them stop on frontmatter that is not valid YAML:
// an unquoted value with ": " in it is the usual cause.
//
//   node scripts/check-skill-frontmatter.mjs [file ...]
//
// With no file given, it checks the two copies of the skill in this repository. Uses js-yaml when it
// can be loaded. Without it, a stricter line-by-line check runs instead, which accepts only one-line
// values.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAX_NAME = 64;
const MAX_DESCRIPTION = 1024;
const MAX_LINES = 500;

let yaml = null;
try {
  yaml = createRequire(import.meta.url)('js-yaml');
} catch {
  yaml = null;
}

function unquote(value) {
  if (/^"(?:[^"\\]|\\.)*"$/.test(value)) return JSON.parse(value);
  if (/^'(?:[^']|'')*'$/.test(value)) return value.slice(1, -1).replace(/''/g, "'");
  return value;
}

// The fallback: every line is `key:` or `key: value`, and a value that is not quoted has nothing in it
// that YAML reads as syntax.
function readLineByLine(frontmatter, problems) {
  const data = {};
  let parent = null;
  frontmatter.split(/\r?\n/).forEach((line, index) => {
    if (!line.trim() || line.trimStart().startsWith('#')) return;
    const at = `line ${index + 2}`;
    const match = /^(\s*)([A-Za-z0-9_-]+):(?:\s+(.*))?$/.exec(line);
    if (!match) {
      problems.push(`${at}: not a "key: value" line`);
      return;
    }
    const [, indent, key, rest] = match;
    const value = (rest ?? '').trim();
    const target = indent && parent ? data[parent] : data;
    if (!value) {
      data[key] = {};
      parent = key;
      return;
    }
    if (!indent) parent = null;
    const quoted = /^"(?:[^"\\]|\\.)*"$/.test(value) || /^'(?:[^']|'')*'$/.test(value);
    if (!quoted) {
      if (/: |:$| #/.test(value)) {
        problems.push(`${at}: the value of "${key}" has ": " or " #" in it; put the value in double quotes`);
      }
      if (/^[\[\]{}&*!|>'"%@`]/.test(value)) {
        problems.push(`${at}: the value of "${key}" starts with a character YAML reserves; put the value in double quotes on one line`);
      }
    }
    target[key] = unquote(value);
  });
  return data;
}

// Valid YAML that still loses text: in an unquoted one-line value, " #" starts a comment, and the rest of
// the line never reaches the tool.
function cutByComment(frontmatter) {
  const problems = [];
  frontmatter.split(/\r?\n/).forEach((line, index) => {
    const match = /^\s*([A-Za-z0-9_-]+):\s+(\S.*)$/.exec(line);
    if (!match) return;
    const value = match[2].trim();
    if (/^["'|>]/.test(value)) return;
    if (/ #/.test(value)) {
      problems.push(`line ${index + 2}: the value of "${match[1]}" is cut at " #", which starts a comment; put the value in double quotes`);
    }
  });
  return problems;
}

function check(file) {
  const problems = [];
  const text = readFileSync(file, 'utf8');
  const found = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  if (!found) return ['no frontmatter: the file must start with a block between two "---" lines'];

  let data = {};
  if (yaml) {
    try {
      data = yaml.load(found[1]) ?? {};
    } catch (error) {
      return [`the frontmatter is not valid YAML: ${String(error.message).split('\n')[0]}`];
    }
    if (typeof data !== 'object' || Array.isArray(data)) return ['the frontmatter must be a mapping of keys to values'];
    problems.push(...cutByComment(found[1]));
  } else {
    data = readLineByLine(found[1], problems);
  }

  const { name, description, metadata } = data;
  if (typeof name !== 'string' || !name) {
    problems.push('"name" is missing');
  } else {
    if (name.length > MAX_NAME) problems.push(`"name" is ${name.length} characters; the limit is ${MAX_NAME}`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
      problems.push('"name" may hold only lowercase letters, digits and single hyphens between them');
    }
    // A skill lives in <name>/SKILL.md; a download waiting to be checked has another file name.
    if (basename(file) === 'SKILL.md' && basename(dirname(file)) !== name) {
      problems.push(`"name" is "${name}" but the skill's folder is "${basename(dirname(file))}"`);
    }
  }
  if (typeof description !== 'string' || !description.trim()) {
    problems.push('"description" is missing');
  } else if (description.length > MAX_DESCRIPTION) {
    problems.push(`"description" is ${description.length} characters; the limit is ${MAX_DESCRIPTION}`);
  }
  if (metadata !== undefined) {
    if (metadata === null || typeof metadata !== 'object' || Array.isArray(metadata)) {
      problems.push('"metadata" must be a mapping');
    } else {
      for (const [key, value] of Object.entries(metadata)) {
        if (typeof value !== 'string') problems.push(`"metadata.${key}" must be a string`);
      }
    }
  }
  const lines = text.split('\n').length;
  if (lines > MAX_LINES) problems.push(`the file is ${lines} lines; the limit for a skill is ${MAX_LINES}`);
  return problems;
}

const files = process.argv.slice(2);
if (!files.length) {
  for (const path of [
    '../skills/audd/SKILL.md',
    '../skills/audd-recognize-files/SKILL.md',
    '../plugins/audd-cli/skills/audd/SKILL.md',
    '../plugins/audd-cli/skills/audd-recognize-files/SKILL.md',
  ]) {
    files.push(fileURLToPath(new URL(path, import.meta.url)));
  }
}

let failed = false;
for (const file of files) {
  const problems = check(file);
  if (problems.length) {
    failed = true;
    console.error(`${file}:`);
    for (const problem of problems) console.error(`  - ${problem}`);
  } else {
    console.log(`${file}: frontmatter OK`);
  }
}
process.exit(failed ? 1 : 0);
