#!/usr/bin/env node
/**
 * ⚡ SceneOS — Multi-Agent Installer
 *
 * Installs the unified SceneOS skill into your AI assistant:
 * - Antigravity / Google Gemini CLI (~/.gemini/config/skills/sceneos/ + AGENTS.md)
 * - Claude Code (~/.claude/skills/sceneos/ + CLAUDE.md)
 * - Cursor IDE (.cursor/skills/sceneos/ + .cursorrules)
 * - OpenAI Codex CLI (~/.codex/skills/sceneos/ + AGENTS.md)
 * - Windsurf / Roo Code (.agents/skills/sceneos/ + .windsurfrules)
 * - Workspace (.agents/skills/sceneos/)
 */

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const cliPath = path.resolve(__dirname, '..', 'bin', 'cli.js');

// Delegate directly to the unified CLI engine
import(cliPath);
