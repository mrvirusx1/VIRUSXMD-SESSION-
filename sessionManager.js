import fs from 'fs';
import path from 'path';
import { makeWASocket, useSingleFileAuthState } from '@adiwajshing/baileys';
import qrcode from 'qrcode';

const sessionsDir = process.env.SESSIONS_DIR || path.resolve(process.cwd(), 'sessions');
if (!fs.existsSync(sessionsDir)) fs.mkdirSync(sessionsDir, { recursive: true });

const sessions = new Map(); // name -> { sock, statePath }

export function listSessionFiles() {
  return fs.readdirSync(sessionsDir)
    .filter(f => f.endsWith('.json'))
    .map(f => f.replace(/\.json$/, ''));
}

export async function createSession(name, io) {
  if (sessions.has(name)) {
    return { ok: false, reason: 'already_exists' };
  }

  const stateFile = path.join(sessionsDir, `${name}.json`);
  const { state, saveState } = await useSingleFileAuthState(stateFile);

  const sock = makeWASocket({
    printQRInTerminal: false,
    auth: state,
    // logger: makeNullLogger() // optional: reduce logs
  });

  sock.ev.on('creds.update', saveState);

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update;
    if (qr) {
      try {
        const dataUrl = await qrcode.toDataURL(qr);
        io.emit('session.qr', { name, qrDataUrl: dataUrl });
      } catch (e) {
        console.error('qrcode generation error', e);
      }
    }
    io.emit('session.update', { name, connection, lastDisconnect: lastDisconnect?.error?.output || null });
  });

  // Basic message handler stub (add your bot logic here)
  sock.ev.on('messages.upsert', (m) => {
    // Example: log incoming messages
    console.log(`[${name}] messages.upsert`, JSON.stringify(m?.messages?.map(mm => ({
      key: mm.key,
      message: mm.message ? Object.keys(mm.message) : null
    }))));
    // TODO: Add your bot response logic here (reply, processing, etc.)
  });

  sessions.set(name, { sock, statePath: stateFile });
  return { ok: true };
}

export function stopSession(name) {
  const entry = sessions.get(name);
  if (!entry) return { ok: false, reason: 'not_found' };
  try {
    entry.sock.end(); // close connection
  } catch (e) {
    console.warn('error closing socket', e);
  }
  sessions.delete(name);
  return { ok: true };
}

export function getSessionSocket(name) {
  const e = sessions.get(name);
  return e ? e.sock : null;
}