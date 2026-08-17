#!/usr/bin/env bash
# ⚡ 3D Graphics & R3F Agent Skills Shell Installer (Mac & Linux)

set -e

TARGET=${1:-"all"}

echo "🚀 Installing 38 Three.js & R3F Agent Skills..."
node "$(dirname "$0")/install-skills.js" --target="$TARGET"
