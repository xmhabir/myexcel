import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const mongoose = require('../node_modules/mongoose');

function loadCoachesFromSeedsTs() {
  const seedsPath = path.resolve(process.cwd(), 'src/lib/coachSeeds.ts');
  const tsSource = fs.readFileSync(seedsPath, 'utf8');
  const match = tsSource.match(/export const INITIAL_COACHES[^=]*=\s*(\[[\s\S]*?\]);/);
  if (!match) {
    throw new Error('Could not parse INITIAL_COACHES from src/lib/coachSeeds.ts');
  }
  return vm.runInNewContext(match[1]);
}

async function main() {
  const coaches = loadCoachesFromSeedsTs();

  const envPath = path.resolve(process.cwd(), '.env.local');
  let uri = process.env.MONGODB_URI;
  if (!uri && fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const match = envContent.match(/MONGODB_URI\s*=\s*"?([^"\r\n]+)"?/);
    if (match) uri = match[1];
  }
  if (!uri) {
    throw new Error('MONGODB_URI not found in environment or .env.local');
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000, family: 4 });
  const col = mongoose.connection.db.collection('coaches');
  await col.createIndex({ coachNo: 1 }, { unique: true });

  const now = new Date();
  const operations = coaches.map((coach) => ({
    updateOne: {
      filter: { coachNo: coach.coachNo },
      update: {
        $set: {
          startingPoint: coach.startingPoint,
          endingPoint: coach.endingPoint,
          departure: coach.departure,
          description: coach.description,
          rate: coach.rate,
          updatedAt: now,
        },
        $setOnInsert: {
          coachNo: coach.coachNo,
          createdAt: now,
        },
      },
      upsert: true,
    },
  }));

  const result = await col.bulkWrite(operations);
  const total = await col.countDocuments();
  console.log('Seed complete:', {
    upsertedCount: result.upsertedCount,
    modifiedCount: result.modifiedCount,
    matchedCount: result.matchedCount,
    total,
  });

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
