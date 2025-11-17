#!/bin/bash

# Setup script for Weather Monitor PWA

echo "⚙️  Weather Monitor PWA - Setup Script"
echo "======================================="
echo ""

# Színek
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 1. Node.js ellenőrzés
echo -e "${BLUE}Checking Node.js...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js nincs telepítve!${NC}"
    echo "Telepítsd innen: https://nodejs.org/"
    exit 1
fi
NODE_VERSION=$(node -v)
echo -e "${GREEN}✓ Node.js telepítve: $NODE_VERSION${NC}"
echo ""

# 2. NPM ellenőrzés
echo -e "${BLUE}Checking NPM...${NC}"
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ NPM nincs telepítve!${NC}"
    exit 1
fi
NPM_VERSION=$(npm -v)
echo -e "${GREEN}✓ NPM telepítve: $NPM_VERSION${NC}"
echo ""

# 3. Firebase CLI ellenőrzés
echo -e "${BLUE}Checking Firebase CLI...${NC}"
if ! command -v firebase &> /dev/null; then
    echo -e "${YELLOW}⚠️  Firebase CLI nincs telepítve${NC}"
    read -p "Szeretnéd telepíteni? (y/n): " install_firebase
    if [ "$install_firebase" = "y" ]; then
        echo "Firebase CLI telepítése..."
        npm install -g firebase-tools
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}✓ Firebase CLI telepítve${NC}"
        else
            echo -e "${RED}❌ Firebase CLI telepítése sikertelen${NC}"
            exit 1
        fi
    else
        echo -e "${YELLOW}⚠️  Firebase CLI szükséges a deployhoz${NC}"
    fi
else
    FIREBASE_VERSION=$(firebase --version)
    echo -e "${GREEN}✓ Firebase CLI telepítve: $FIREBASE_VERSION${NC}"
fi
echo ""

# 4. Környezeti változók
echo -e "${BLUE}Setting up environment variables...${NC}"
if [ ! -f .env ]; then
    if [ -f .env.example ]; then
        cp .env.example .env
        echo -e "${GREEN}✓ .env fájl létrehozva${NC}"
        echo -e "${YELLOW}⚠️  FONTOS: Töltsd ki a .env fájlt a Firebase konfigurációddal!${NC}"
    else
        echo -e "${RED}❌ .env.example fájl nem található${NC}"
        exit 1
    fi
else
    echo -e "${GREEN}✓ .env fájl már létezik${NC}"
fi
echo ""

# 5. Függőségek telepítése
echo -e "${BLUE}Installing dependencies...${NC}"
echo "Main project dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Függőségek telepítése sikertelen${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Main dependencies telepítve${NC}"
echo ""

# 6. Functions függőségek
if [ -d "functions" ]; then
    echo "Functions dependencies..."
    cd functions
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Functions függőségek telepítése sikertelen${NC}"
        cd ..
        exit 1
    fi
    cd ..
    echo -e "${GREEN}✓ Functions dependencies telepítve${NC}"
fi
echo ""

# 7. Firebase inicializálás
echo -e "${BLUE}Firebase Project Setup${NC}"
read -p "Már létrehoztál Firebase projektet? (y/n): " has_firebase_project

if [ "$has_firebase_project" = "y" ]; then
    echo ""
    echo "Firebase bejelentkezés..."
    firebase login
    
    if [ $? -eq 0 ]; then
        echo ""
        echo "Firebase projekt inicializálása..."
        firebase init
        
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}✓ Firebase projekt inicializálva${NC}"
        else
            echo -e "${YELLOW}⚠️  Firebase init kihagyva${NC}"
        fi
    else
        echo -e "${RED}❌ Firebase bejelentkezés sikertelen${NC}"
    fi
else
    echo ""
    echo -e "${YELLOW}Kérlek hozz létre egy Firebase projektet:${NC}"
    echo "1. Menj a https://console.firebase.google.com oldalra"
    echo "2. Kattints 'Add project' gombra"
    echo "3. Engedélyezd a következő szolgáltatásokat:"
    echo "   - Firestore Database"
    echo "   - Cloud Functions"
    echo "   - Hosting"
    echo "   - Cloud Messaging"
    echo "4. Futtasd újra ezt a scriptet: ./setup.sh"
fi
echo ""

# 8. OpenWeatherMap API kulcs
echo -e "${BLUE}Weather API Setup${NC}"
echo "Szükséged lesz egy OpenWeatherMap API kulcsra."
echo "Regisztrálj itt: https://openweathermap.org/api"
echo ""
read -p "Már van API kulcsod? (y/n): " has_api_key

if [ "$has_api_key" = "y" ]; then
    read -p "Add meg az API kulcsot: " api_key
    if [ -n "$api_key" ]; then
        echo "API kulcs beállítása a Firebase Functions config-ban..."
        firebase functions:config:set weather.apikey="$api_key"
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}✓ Weather API kulcs beállítva${NC}"
        fi
    fi
else
    echo -e "${YELLOW}⚠️  Kérlek szerezz be egy API kulcsot és állítsd be később:${NC}"
    echo "firebase functions:config:set weather.apikey=\"YOUR_API_KEY\""
fi
echo ""

# 9. Összefoglaló
echo ""
echo -e "${GREEN}================================${NC}"
echo -e "${GREEN}Setup befejezve!${NC}"
echo -e "${GREEN}================================${NC}"
echo ""
echo "Következő lépések:"
echo ""
echo "1. Töltsd ki a .env fájlt a Firebase konfigurációddal"
echo ""
echo "2. Frissítsd a firebase-messaging-sw.js fájlt:"
echo "   public/firebase-messaging-sw.js"
echo ""
echo "3. Indítsd el a fejlesztői szervert:"
echo "   npm start"
echo ""
echo "4. Deploy production-ba:"
echo "   npm run build"
echo "   firebase deploy"
echo ""
echo "5. Vagy használd a deploy scriptet:"
echo "   chmod +x deploy.sh"
echo "   ./deploy.sh"
echo ""
echo -e "${BLUE}Dokumentáció: README.md${NC}"
echo ""