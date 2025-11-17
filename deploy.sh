#!/bin/bash

# Deploy script for Weather Monitor PWA

echo "🚀 Weather Monitor PWA Deploy Script"
echo "======================================"
echo ""

# Színek
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Ellenőrzés: van-e .env fájl
if [ ! -f .env ]; then
    echo -e "${RED}❌ Hiba: .env fájl nem található!${NC}"
    echo "Másold át a .env.example fájlt .env néven és töltsd ki az értékeket."
    exit 1
fi

# Ellenőrzés: van-e firebase-tools
if ! command -v firebase &> /dev/null; then
    echo -e "${RED}❌ Hiba: firebase-tools nincs telepítve!${NC}"
    echo "Telepítsd: npm install -g firebase-tools"
    exit 1
fi

# 1. Függőségek telepítése
echo -e "${YELLOW}📦 Függőségek telepítése...${NC}"
npm install

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Függőségek telepítése sikertelen!${NC}"
    exit 1
fi

# 2. Functions függőségek
echo -e "${YELLOW}📦 Functions függőségek telepítése...${NC}"
cd functions
npm install
cd ..

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Functions függőségek telepítése sikertelen!${NC}"
    exit 1
fi

# 3. Lint ellenőrzés
echo -e "${YELLOW}🔍 Kód ellenőrzés (lint)...${NC}"
npm run lint 2>/dev/null || echo "Lint kihagyva"

# 4. Build
echo -e "${YELLOW}🏗️  Production build létrehozása...${NC}"
npm run build

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Build sikertelen!${NC}"
    exit 1
fi

# 5. Firebase deploy választás
echo ""
echo "Mit szeretnél telepíteni?"
echo "1) Teljes deploy (hosting + functions + firestore)"
echo "2) Csak hosting"
echo "3) Csak functions"
echo "4) Csak firestore rules"
echo ""
read -p "Válassz (1-4): " choice

case $choice in
    1)
        echo -e "${YELLOW}🚀 Teljes deploy indítása...${NC}"
        firebase deploy
        ;;
    2)
        echo -e "${YELLOW}🌐 Hosting deploy indítása...${NC}"
        firebase deploy --only hosting
        ;;
    3)
        echo -e "${YELLOW}⚙️  Functions deploy indítása...${NC}"
        firebase deploy --only functions
        ;;
    4)
        echo -e "${YELLOW}🔒 Firestore rules deploy indítása...${NC}"
        firebase deploy --only firestore:rules
        ;;
    *)
        echo -e "${RED}❌ Érvénytelen választás!${NC}"
        exit 1
        ;;
esac

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✅ Deploy sikeres!${NC}"
    echo ""
    echo "🎉 Az alkalmazás elérhető:"
    echo "https://YOUR_PROJECT_ID.web.app"
    echo ""
else
    echo -e "${RED}❌ Deploy sikertelen!${NC}"
    exit 1
fi