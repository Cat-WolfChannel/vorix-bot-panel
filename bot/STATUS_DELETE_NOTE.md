# Status Message Cleanup

The bot now only deletes **Minecraft status messages** when updating the status channel.

It detects status messages by:
- Presence of the `refresh_mc_status` button
- Embed title ending with `– Online` or `– Offline`
- Title containing `ist wieder online` / `ist offline`
- Footer containing `Update alle 5 Min`

**Announcements and other bot messages are left untouched.**

Full bot code is in the local `index.js` (1089 lines) with `deleteStatusMessages` + `isMinecraftStatusMessage`.

To restore the full bot on Quaxly: copy the complete index.js from the conversation / artifacts.
