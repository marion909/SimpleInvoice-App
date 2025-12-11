# SimpleInvoice React Native App

Eine moderne React Native App für [SimpleInvoice.at](https://www.simpleinvoice.at), entwickelt mit Expo, TypeScript und React Native Paper.

## 🚀 Features

### ✅ Implementiert

- **Authentication** - Login & Registrierung mit Session-Management
- **Dashboard** - Finanzübersicht mit offenen Rechnungen und Umsatz
- **Rechnungen** - Erstellen, Bearbeiten, Versenden, Als bezahlt markieren, PDF-Download
- **Angebote** - Erstellen, Versenden, Annehmen/Ablehnen, In Auftrag umwandeln
- **Aufträge** - Aus Angeboten erstellen, Lieferungen erfassen, Rechnungen erstellen
- **Kunden** - Vollständige Kundenverwaltung mit Kontaktdaten
- **Artikel** - Artikelstammdaten verwalten
- **Mehrsprachigkeit** - Deutsch, Englisch & Serbisch (Kyrillisch)
- **Material Design** - React Native Paper UI-Komponenten
- **Paginierte Tab-Navigation** - 4 Tabs pro Seite mit Pfeil-Navigation
- **TypeScript** - Vollständige Type-Safety
- **React Query** - Effizientes Data-Fetching und Caching mit Auto-Refresh
- **Subscription-Handling** - Automatische 402-Error-Behandlung

### 📊 Status-Workflows

**Rechnungen:** Entwurf → Gesendet → Bezahlt / Überfällig / Storniert

**Angebote:** Entwurf → Gesendet → Angenommen → Umgewandelt (zu Auftrag)

**Aufträge:** Entwurf → In Bearbeitung → Teilweise abgeschlossen → Abgeschlossen → Fakturiert

## 📋 Voraussetzungen

- Node.js (v18 oder höher)
- Bun (v1.0 oder höher)
- Expo CLI
- iOS Simulator (für macOS) oder Android Emulator

## 🛠️ Installation

1. **Dependencies installieren:**
   ```bash
   bun install
   ```

2. **App starten:**
   ```bash
   # Development Build
   bun start

   # iOS Simulator (nur macOS)
   bun run ios

   # Android Emulator
   bun run android

   # Web Browser
   bun run web
   ```

## 📁 Projektstruktur

```
SimpleInvoice-APP/
├── app/                          # Expo Router App-Verzeichnis
│   ├── (auth)/                   # Auth-Screens (Login, Register)
│   ├── (tabs)/                   # Main App mit Bottom Tabs
│   │   ├── index.tsx             # Dashboard
│   │   ├── invoices/             # Rechnungen (List, Detail, Create)
│   │   ├── quotes/               # Angebote (List, Detail, Create)
│   │   ├── orders/               # Aufträge (List, Detail, Create)
│   │   ├── clients/              # Kunden (List, Detail, Create)
│   │   ├── articles/             # Artikel (List, Detail, Create)
│   │   └── settings/             # Einstellungen
│   └── _layout.tsx               # Root Layout mit Custom TabBar
├── src/
│   ├── api/                      # API-Client und Service-Module
│   │   ├── client.ts             # Axios-Instance mit Interceptors
│   │   ├── invoices.ts           # Rechnungen API
│   │   ├── quotes.ts             # Angebote API
│   │   ├── orders.ts             # Aufträge API
│   │   ├── clients.ts            # Kunden API
│   │   └── articles.ts           # Artikel API
│   ├── hooks/                    # React Query Hooks
│   │   ├── useInvoices.ts        # Rechnungen Hooks
│   │   ├── useQuotes.ts          # Angebote Hooks
│   │   └── useOrders.ts          # Aufträge Hooks
│   ├── i18n/                     # Internationalisierung
│   │   ├── de.json               # Deutsche Übersetzungen
│   │   ├── en.json               # Englische Übersetzungen
│   │   ├── sr.json               # Serbische Übersetzungen (Kyrillisch)
│   │   └── index.ts              # i18n-Konfiguration
│   └── types/                    # TypeScript Types
│       └── api.types.ts          # API-Typen
├── assets/                       # App Icon und Splash Screen
├── app.json                      # Expo-Konfiguration
└── API.md                        # API-Dokumentation
```

## 🔑 API-Integration

Die App integriert alle SimpleInvoice.at API-Endpunkte:

### Authentication
- POST `/api/auth/signin` - Login
- POST `/api/auth/register` - Registrierung
- GET `/api/auth/session` - Session abrufen
- POST `/api/auth/signout` - Logout

### Resources
- **Invoices** - Rechnungen erstellen, bearbeiten, versenden, stornieren
- **Clients** - Kundenverwaltung
- **Articles** - Artikelverwaltung
- **Payments** - Zahlungserfassung
- **Finances** - Finanzberichte und Exporte
- **Settings** - Firmeneinstellungen, Logo-Upload
- **Subscription** - Abo-Verwaltung, Stripe-Integration

## 🎨 Theme & Design

Die App verwendet ein Custom-Theme basierend auf React Native Paper mit:

- **Primary Color:** #007AFF (iOS Blue)
- **Secondary Color:** #34C759 (iOS Green)
- **Error Color:** #FF3B30 (iOS Red)
- **Warning Color:** #FF9500 (iOS Orange)

Light & Dark Mode werden automatisch basierend auf Systemeinstellungen unterstützt.

## 🌐 Internationalisierung

Die App unterstützt:
- 🇩🇪 Deutsch (Standard)
- 🇬🇧 Englisch
- 🇷🇸 Serbisch (Kyrillisch)

Die Sprache wird automatisch basierend auf den Geräteeinstellungen gewählt oder kann in den Einstellungen geändert werden.

## 🔐 Authentication

- **Session-basiert** mit Cookie-Management
- **Secure Storage** für Session-Token (expo-secure-store)
- **Automatische Redirects** basierend auf Auth-Status
- **Protected Routes** mit Expo Router

## 📦 Technologie-Stack

| Bereich | Technologie |
|---------|-------------|
| Framework | React Native 0.81 + Expo SDK 54 |
| Navigation | Expo Router 6 |
| UI | React Native Paper 5 (Material Design 3) |
| State | TanStack Query (React Query) 5 |
| i18n | i18next + react-i18next |
| HTTP | Axios |
| TypeScript | 5.7 |

## 📄 Lizenz

Proprietär - © [SimpleInvoice.at](https://www.simpleinvoice.at)

## 🔗 Links

- [SimpleInvoice.at](https://www.simpleinvoice.at)
- [Expo Documentation](https://docs.expo.dev/)
- [React Native Paper](https://reactnativepaper.com/)
