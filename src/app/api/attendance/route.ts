import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Attendance from '@/models/Attendance';

export async function GET(req: Request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const scope = searchParams.get('scope'); // 'all' or 'my'

    await connectDB();
    const query: any = {};
    if (session.role !== 'admin' || scope === 'my') {
      query.uid = session.uid;
    }

    const records = await Attendance.find(query).sort({ timestamp: -1 }).limit(100);
    return NextResponse.json({ success: true, records });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    await connectDB();

    const now = new Date();
    const record = await Attendance.create({
      uid: session.uid,
      name: session.fullName,
      date: now.toLocaleDateString('en-GB'),
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      timestamp: Date.now(),
      latitude: body.latitude,
      longitude: body.longitude,
      counterLoc: session.counterLoc,
    });

    return NextResponse.json({
      success: true,
      record,
      message: 'Attendance recorded successfully',
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
