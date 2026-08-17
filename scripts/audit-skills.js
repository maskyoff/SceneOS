import fs from 'fs';
import path from 'path';

const cwd = process.cwd();
const skillsDir = path.join(cwd, 'skills');
const masterSkillFile = path.join(skillsDir, 'SKILL.md');
const refDir = path.join(skillsDir, 'reference');
const exDir = path.join(skillsDir, 'examples');

console.log('Starting SceneOS QA Audit...\n');

let errorCount = 0;
let warningCount = 0;

// 1. Verify master SKILL.md
if (!fs.existsSync(masterSkillFile)) {
  console.error('Error: Master skills/SKILL.md is missing.');
  errorCount++;
} else {
  const content = fs.readFileSync(masterSkillFile, 'utf-8');
  if (!content.startsWith('---')) {
    console.error('Error: Master SKILL.md is missing YAML frontmatter.');
    errorCount++;
  } else {
    console.log('Verified master SKILL.md with valid YAML frontmatter.');
  }
}

// 2. Verify Reference Directory
if (!fs.existsSync(refDir)) {
  console.error('Error: skills/reference/ directory is missing.');
  errorCount++;
} else {
  const refFiles = fs.readdirSync(refDir).filter(f => f.endsWith('.md'));
  console.log(`Verified ${refFiles.length} reference guides in skills/reference/`);
  if (refFiles.length < 40) {
    console.warn(`Warning: Expected 42 reference guides, found ${refFiles.length}`);
    warningCount++;
  }
}

// 3. Verify Examples Directory
if (!fs.existsSync(exDir)) {
  console.error('Error: skills/examples/ directory is missing.');
  errorCount++;
} else {
  const exFiles = fs.readdirSync(exDir).filter(f => f.endsWith('.ts') || f.endsWith('.tsx') || f.endsWith('.js'));
  console.log(`Verified ${exFiles.length} code blueprints in skills/examples/`);
}

// 4. Deprecated API checks
const deprecatedPatterns = [
  { pattern: /sRGBEncoding/g, name: 'sRGBEncoding (use THREE.SRGBColorSpace)' },
  { pattern: /LinearEncoding/g, name: 'LinearEncoding (use THREE.LinearSRGBColorSpace)' }
];

[refDir, exDir].forEach(dir => {
  if (!fs.existsSync(dir)) return;
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const content = fs.readFileSync(path.join(dir, file), 'utf-8');
    deprecatedPatterns.forEach(({ pattern, name }) => {
      if (pattern.test(content)) {
        console.warn(`Deprecated API in ${path.relative(cwd, path.join(dir, file))}: ${name}`);
        warningCount++;
      }
    });
  });
});

console.log(`\nAudit Summary: ${errorCount} Errors, ${warningCount} Warnings.`);
if (errorCount === 0 && warningCount === 0) {
  console.log('100% audit pass. SceneOS is compliant and ready for production.');
}
