import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Coach from '@/models/Coach';
import { INITIAL_COACHES } from '@/lib/coachSeeds';

async function seedCoaches() {
  await connectDB();

  const operations = INITIAL_COACHES.map((coach) => ({
    updateOne: {
      filter: { coachNo: coach.coachNo },
      update: {
        $set: {
          startingPoint: coach.startingPoint,
          endingPoint: coach.endingPoint,
          departure: coach.departure,
          description: coach.description,
          rate: coach.rate,
        },
        $setOnInsert: {
          coachNo: coach.coachNo,
        },
      },
      upsert: true,
    },
  }));

  const result = await Coach.bulkWrite(operations);
  const total = await Coach.countDocuments();

  return NextResponse.json({
    success: true,
    message: 'Coaches seeded successfully',
    upsertedCount: result.upsertedCount,
    modifiedCount: result.modifiedCount,
    matchedCount: result.matchedCount,
    total,
  });
}

export async function GET() {
  try {
    return await seedCoaches();
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to seed coaches' },
      { status: 500 }
    );
  }
}

export async function POST() {
  try {
    return await seedCoaches();
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to seed coaches' },
      { status: 500 }
    );
  }
}
