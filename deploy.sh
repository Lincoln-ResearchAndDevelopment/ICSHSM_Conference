#!/bin/bash
# ============================================
# ICSHSM 2026 — Plesk Deployment Script
# Run from the Plesk server's app directory
# This replaces code files, keeps .env & uploads
# ============================================
set -e

echo "🚀 ICSHSM 2026 — Starting deployment..."

# 1. Backup uploads (just in case)
if [ -d "public/uploads" ]; then
  echo "📦 Backing up uploads..."
  cp -r public/uploads /tmp/icshsm-uploads-backup-$(date +%Y%m%d-%H%M%S) 2>/dev/null || true
fi

# 2. Backup .env (NEVER overwrite this)
if [ -f ".env" ]; then
  cp .env /tmp/icshsm-env-backup-$(date +%Y%m%d-%H%M%S)
  echo "🔐 .env backed up"
fi
if [ -f ".env.local" ]; then
  cp .env.local /tmp/icshsm-env-local-backup-$(date +%Y%m%d-%H%M%S)
  echo "🔐 .env.local backed up"
fi

# 3. Pull latest code (or unzip if using archive)
echo "📥 Updating code..."
if [ -d ".git" ]; then
  git fetch origin merged-secure 2>/dev/null && git checkout merged-secure && git pull origin merged-secure
else
  echo "⚠️  No git repo — extract the deploy zip manually, then re-run with: bash deploy.sh --skip-pull"
  echo "   Or use Plesk Git integration to pull from GitHub"
fi

# 4. Install dependencies
echo "📦 Installing dependencies..."
npm install --production=false

# 5. Build the app
echo "🔨 Building Next.js app..."
npm run build

# 6. Restart the app via Plesk
echo "🔄 Restarting Node.js app..."
# Plesk Node.js restart — two common methods:
# Method A) Touch the app restart file Plesk watches:
touch tmp/restart.txt 2>/dev/null || true
# Method B) Use the Plesk CLI:
plesk ext nodejs --restart -domain icshsm2026.lincoln.edu.ng 2>/dev/null || true

echo "✅ Deployment complete!"
echo ""
echo "📋 Post-deploy checklist:"
echo "  1. Visit https://icshsm2026.lincoln.edu.ng/registration-as-participant"
echo "  2. Verify payment steps and bank details are visible"
echo "  3. Visit /registration-fee to check pricing"
echo "  4. Test admin login at /admin/login"
echo "  5. If app doesn't start, check Plesk > Node.js > App > Logs"
