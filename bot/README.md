# VØRIX Discord Bot

## Wichtig

Die **vollständige** `index.js` (ca. 45 KB) liegt lokal bereit und muss auf **Quaxly** deployed werden:

- Quelle: aktuelle Bot-Datei mit Feature-Toggles, MC-Intervall, only-on-change, Status-Cleanup
- Auf Quaxly die `index.js` ersetzen und Bot neu starten

Die Datei in diesem Repo unter `bot/index.js` ist ein Loader; für den Produktiv-Bot bitte die vollständige Einzeldatei verwenden (aus dem Chat/Artifacts bzw. vom Maintainer).

## Env

```
DISCORD_BOT_TOKEN=
MONGODB_URI=
GEMINI_API_KEY=
```

## Features (Panel-gesteuert)

| Flag | Bedeutung |
|------|-----------|
| enableWelcome | Willkommensnachricht |
| enableAutoRole | Auto-Role beim Join |
| enableTickets | Ticket-System |
| enableAnnounce | !announce |
| enableMcStatus | Minecraft-Status |
| enableSupportVoice | Support-Voice-Logging |
| mcStatusIntervalMinutes | 0 = nur manuell, sonst Intervall in Minuten |
| mcStatusOnlyOnChange | true = nur bei Änderung senden |

## Start

```bash
npm i discord.js mongoose minecraft-server-util dotenv
node index.js
```
