#!/usr/bin/env node
/**
 * SceneOS CLI — 3D Web & React Three Fiber Skills Engine
 *
 * Usage:
 *   npx sceneos install [cursor|claude|antigravity|codex|windsurf|all]
 *   npx sceneos list
 *   npx sceneos audit [path]
 *   npx sceneos --help
 */

import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const homedir = os.homedir();
const cwd = process.cwd();

const args = process.argv.slice(2);
const command = args[0] || '--help';

function showHelp() {
  console.log(`
SceneOS — 3D Web & React Three Fiber Skills Suite (r160+)

Usage:
  npx sceneos <command> [options]

Commands:
  install [target]   Install SceneOS into your AI assistant
                     Targets: cursor, claude, antigravity, codex, windsurf, all (default)
  list               List all 42 reference guides and topic modules
  audit [path]       Scan codebase for 3D anti-patterns (setState in useFrame, missing DPR, etc.)
  --help, -h         Show help screen
  --version, -v      Show version

Examples:
  npx sceneos install cursor
  npx sceneos install claude
  npx sceneos audit src/
  `);
}

function listSkills() {
  const refDir = path.join(rootDir, 'skills', 'reference');
  if (!fs.existsSync(refDir)) {
    console.error('Error: reference directory not found.');
    process.exit(1);
  }

  const items = fs.readdirSync(refDir).filter(f => f.endsWith('.md'));

  console.log(`SceneOS Reference Topics (${items.length} total):\n`);
  items.forEach((file, idx) => {
    const topicName = file.replace(/\.md$/, '');
    console.log(`  ${(idx + 1).toString().padStart(2, ' ')}. ${topicName}`);
  });
  console.log(`\nRun 'npx sceneos install' to install.\n`);
}

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function installSkills(rawTarget = 'all') {
  const target = rawTarget.replace(/^--target=/, '').toLowerCase();
  const sourceSkillsDir = path.join(rootDir, 'skills');

  const configs = {
    cursor: {
      name: 'Cursor IDE',
      dirs: [path.join(cwd, '.cursor', 'skills', 'sceneos')],
      ruleSource: path.join(rootDir, '.cursorrules'),
      ruleDest: path.join(cwd, '.cursorrules')
    },
    claude: {
      name: 'Claude Code',
      dirs: [
        path.join(homedir, '.claude', 'skills', 'sceneos'),
        path.join(cwd, '.claude', 'skills', 'sceneos')
      ],
      ruleSource: path.join(rootDir, 'CLAUDE.md'),
      ruleDest: path.join(cwd, 'CLAUDE.md')
    },
    antigravity: {
      name: 'Google Antigravity / Gemini CLI',
      dirs: [path.join(homedir, '.gemini', 'config', 'skills', 'sceneos')],
      ruleSource: path.join(rootDir, 'AGENTS.md'),
      ruleDest: path.join(cwd, 'AGENTS.md')
    },
    gemini: {
      name: 'Google Antigravity / Gemini CLI',
      dirs: [path.join(homedir, '.gemini', 'config', 'skills', 'sceneos')],
      ruleSource: path.join(rootDir, 'AGENTS.md'),
      ruleDest: path.join(cwd, 'AGENTS.md')
    },
    codex: {
      name: 'OpenAI Codex CLI',
      dirs: [
        path.join(homedir, '.codex', 'skills', 'sceneos'),
        path.join(cwd, '.codex', 'skills', 'sceneos')
      ],
      ruleSource: path.join(rootDir, 'AGENTS.md'),
      ruleDest: path.join(cwd, 'AGENTS.md')
    },
    windsurf: {
      name: 'Windsurf / Roo Code',
      dirs: [path.join(cwd, '.agents', 'skills', 'sceneos')],
      ruleSource: path.join(rootDir, '.windsurfrules'),
      ruleDest: path.join(cwd, '.windsurfrules')
    },
    workspace: {
      name: 'Current Workspace',
      dirs: [path.join(cwd, '.agents', 'skills', 'sceneos')],
      ruleSource: path.join(rootDir, 'AGENTS.md'),
      ruleDest: path.join(cwd, 'AGENTS.md')
    }
  };

  const targetsToRun = target === 'all'
    ? ['cursor', 'claude', 'antigravity', 'codex', 'windsurf']
    : [target];

  targetsToRun.forEach((key) => {
    const config = configs[key];
    if (!config) {
      console.warn(`Warning: Unknown target: ${key}. Skipping.`);
      return;
    }
    console.log(`Installing SceneOS for ${config.name}...`);
    config.dirs.forEach((destDir) => {
      try {
        if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });
        copyDirRecursive(sourceSkillsDir, destDir);
        console.log(`  Installed to: ${destDir}`);
      } catch (err) {
        console.warn(`  Warning: Could not write to ${destDir}: ${err.message}`);
      }
    });

    if (config.ruleSource && fs.existsSync(config.ruleSource) && config.ruleDest) {
      try {
        if (config.ruleSource !== config.ruleDest) {
          fs.copyFileSync(config.ruleSource, config.ruleDest);
        }
        console.log(`  Configured rule file: ${path.basename(config.ruleDest)}`);
      } catch (err) {
        console.warn(`  Warning: Could not write rule file: ${err.message}`);
      }
    }
  });

  console.log(`\nSceneOS installed successfully.\n`);
}

function auditCodebase(targetPath = '.') {
  const scanDir = path.resolve(cwd, targetPath);
  console.log(`Scanning for 3D anti-patterns in: ${scanDir}\n`);

  let issuesFound = 0;

  const antiPatterns = [
    {
      name: 'State Mutation in useFrame',
      regex: /useFrame\s*\([^)]*\)\s*=>\s*\{[^}]*set[A-Z]\w*\s*\(/s,
      advice: 'Never call setState inside useFrame(). Mutate Three.js ref properties directly (e.g. ref.current.rotation.y += delta).'
    },
    {
      name: 'Unclamped Canvas DPR',
      regex: /<Canvas(?![^>]*\bdpr=)/,
      advice: 'Always clamp DPR on <Canvas dpr={[1, 2]}> to prevent performance drops on Retina and mobile screens.'
    },
    {
      name: 'Deprecated sRGBEncoding',
      regex: /sRGBEncoding/,
      advice: 'Use THREE.SRGBColorSpace (Three.js r152+).'
    },
    {
      name: 'Deprecated LinearEncoding',
      regex: /LinearEncoding/,
      advice: 'Use THREE.LinearSRGBColorSpace.'
    }
  ];

  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (['node_modules', '.git', 'dist', 'build', '_docs', 'scripts', 'bin', '.cursor', '.claude', '.codex', '.agents'].includes(entry.name)) continue;
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (/\.(js|jsx|ts|tsx)$/.test(entry.name)) {
        const content = fs.readFileSync(fullPath, 'utf-8');
        antiPatterns.forEach((ap) => {
          if (ap.regex.test(content)) {
            issuesFound++;
            console.log(`[${ap.name}] in ${path.relative(cwd, fullPath)}`);
            console.log(`  Fix: ${ap.advice}\n`);
          }
        });
      }
    }
  }

  walk(scanDir);

  if (issuesFound === 0) {
    console.log(`0 anti-patterns detected. Clean 3D code.`);
  } else {
    console.log(`Found ${issuesFound} 3D performance issue(s).`);
  }
}

// Router
if (command.startsWith('--target=')) {
  installSkills(command.split('=')[1]);
} else {
  switch (command) {
    case 'install':
      installSkills(args[1] || 'all');
      break;
    case 'list':
    case '--list':
      listSkills();
      break;
    case 'audit':
      auditCodebase(args[1] || '.');
      break;
    case '--version':
    case '-v':
      console.log('SceneOS v1.0.0');
      break;
    case '--help':
    case '-h':
    default:
      showHelp();
      break;
  }
}
