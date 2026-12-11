import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Coach from '@/models/Coach';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Admin only' }, { status: 403 });
    }

    const { id } = await params;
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

    const duplicate = await Coach.findOne({ coachNo, _id: { $ne: id } });
    if (duplicate) {
      return NextResponse.json(
        { success: false, message: `Coach No "${coachNo}" is already used by another coach` },
        { status: 409 }
      );
    }

    const coach = await Coach.findByIdAndUpdate(
      id,
      {
        coachNo,
        startingPoint,
        endingPoint,
        departure,
        description,
        rate,
      },
      { new: true }
    );

    if (!coach) {
      return NextResponse.json({ success: false, message: 'Coach not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      coach,
      message: 'Coach updated successfully',
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update coach' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Admin only' }, { status: 403 });
    }

    const { id } = await params;
    await connectDB();

    const deleted = await Coach.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ success: false, message: 'Coach not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Coach deleted successfully',
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete coach' },
      { status: 500 }
    );
  }
}
