#!/usr/bin/env bash
# =============================================================================
#  deploy.sh — MeteoAnalytics UZ → obhavo.aitizim.uz
#  Ishlatish (lokal kompyuterdan):   ./deploy/deploy.sh
#
#  Nima qiladi:
#    1) production build (vite build → dist/, kalit bundle'ga tushmaydi)
#    2) dist/ va server/ ni serverga rsync qiladi
#    3) `/api` proxy xizmati (obhavo-api) ni qayta ishga tushiradi
#    4) https://obhavo.aitizim.uz ni tekshiradi
#
#  Faqat server/index.mjs o'zgarganda xizmatni restart qilish uchun sudo kerak.
#  Parolni SUDO_PASS muhit o'zgaruvchisi orqali bering:
#      SUDO_PASS=kali ./deploy/deploy.sh
# =============================================================================

set -euo pipefail

SSH_HOST="serfayz"
REMOTE="/var/www/obhavo.aitizim.uz"
DOMAIN="obhavo.aitizim.uz"
LOCAL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

cd "$LOCAL_DIR"

echo "▶ [1/4] Production build..."
npm run build

echo "▶ [2/4] Frontendni yuklash (dist → $REMOTE/dist)..."
rsync -az --delete -e "ssh -o BatchMode=yes" dist/ "$SSH_HOST:$REMOTE/dist/"

echo "▶ [3/4] Backendni yuklash (server → $REMOTE/server)..."
rsync -az -e "ssh -o BatchMode=yes" server/index.mjs "$SSH_HOST:$REMOTE/server/index.mjs"

if [ -n "${SUDO_PASS:-}" ]; then
  echo "▶ [3b] obhavo-api xizmatini qayta ishga tushirish..."
  ssh -o BatchMode=yes "$SSH_HOST" "echo '$SUDO_PASS' | sudo -S -p '' systemctl restart obhavo-api" || true
fi

echo "▶ [4/4] Holatni tekshirish..."
CODE=$(curl -s -o /dev/null -w "%{http_code}" "https://$DOMAIN/")
HEALTH=$(curl -s "https://$DOMAIN/api/health" || echo "—")
echo "   HTTP: $CODE"
echo "   API : $HEALTH"
echo ""
echo "✅ Deploy tugadi → https://$DOMAIN"
