import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer = null;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (uri) {
    try {
      await mongoose.connect(uri);
    } catch (err) {
      console.error(
        '\nCould not connect to MongoDB at MONGODB_URI.\n' +
          'Check that the Atlas cluster exists and is running (not paused),\n' +
          'that your current IP is whitelisted (Network Access → Add IP),\n' +
          'that the username/password in server/.env are correct,\n' +
          'and that you have network access.\n' +
          `Underlying error: ${err.message}\n`
      );
      throw err;
    }
    console.log('MongoDB connected (Atlas/remote)');
    return { mode: 'remote' };
  }
  memoryServer = await MongoMemoryServer.create({ instance: { launchTimeout: 120000 } });
  await mongoose.connect(memoryServer.getUri('royalchy'));
  console.log('MongoDB connected (in-memory dev database)');
  return { mode: 'memory' };
}

export const dbState = () => ({
  connected: mongoose.connection.readyState === 1,
  mode: memoryServer ? 'memory' : process.env.MONGODB_URI ? 'remote' : 'none',
});
