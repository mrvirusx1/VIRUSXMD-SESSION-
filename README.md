# WhatsApp Session Site for ᚛☣𝗩𝗜𝗥𝗨𝗦 𝗫𝗠𝗗☣᚜

This project provides a simple web interface to create and manage WhatsApp Web sessions for your bot using Baileys, Express and Socket.IO.

Features
- Create named sessions (each stored in `sessions/<name>.json`)
- Show QR code in the browser for scanning
- Show session connection state
- Minimal UI for starting/stopping sessions

Security & Terms
- Be careful storing session files: treat them as credentials.
- Ensure you comply with WhatsApp terms of service.

Quick start
1. Install dependencies:
   npm install

2. Start server:
   npm start

3. Open http://localhost:3000 and create a session name, then scan the QR with the WhatsApp account you want the bot to use.

Where to add bot logic
- See `src/sessionManager.js` — after a session socket is connected you can add message handlers (search for the "TODO: add message handlers" comment).

Environment variables
- PORT (default 3000)
- SESSIONS_DIR (default ./sessions)
