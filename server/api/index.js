// Vercel serverless entry — one function serves the whole Express API.
// (Used only on Vercel with Root Directory = server/; local dev uses src/index.js.)
import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import { ensureSeeded } from '../src/bootstrap.js';

let ready = null;

function bootOnce() {
  if (!ready) {
    ready = (async () => {
      await connectDB();
      await ensureSeeded();
    })().catch((err) => {
      ready = null; // let the next invocation retry instead of caching the failure
      throw err;
    });
  }
  return ready;
}

export default async function handler(req, res) {
  await bootOnce();
  return app(req, res);
}
