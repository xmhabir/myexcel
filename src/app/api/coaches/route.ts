import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Coach from '@/models/Coach';

export async function GET() {
  try {
    await connectDB();
    const coaches = await Coach.find({}).sort({ coachNo: 1 }).lean();
    return NextResponse.json({ success: true, coaches });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch coaches' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Admin only' }, { status: 403 });
    }

    const body = await req.json();
    const coachNo = String(body.coachNo ?? '').trim();
    const startingPoint = String(body.startingPoint ?? '').trim();
    const endingPoint = String(body.endingPoint ?? '').trim();
    const departure = String(body.departure ?? '').trim();
    const description = String(body.description ?? '').trim() || endingPoint;
    const rate = Number(body.rate) || 0;

    if (!coachNo || !startingPoint || !endingPoint || !departure) {
      return NextResponse.json(
        {
          success: false,
          message: 'Coach No, Starting Point, Ending Point, and Departure are required',
        },
        { status: 400 }
      );
    }

    await connectDB();

    const existing = await Coach.findOne({ coachNo });
    if (existing) {
      return NextResponse.json(
        { success: false, message: `Coach No "${coachNo}" already exists` },
        { status: 409 }
      );
    }

    const coach = await Coach.create({
      coachNo,
      startingPoint,
      endingPoint,
      departure,
      description,
      rate,
    });

    return NextResponse.json({
      success: true,
      coach,
      message: 'Coach added successfully',
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to add coach' },
      { status: 500 }
    );
  }
}
