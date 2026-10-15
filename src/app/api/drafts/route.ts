import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Draft from '@/models/Draft';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const draft = await Draft.findOne({ uid: session.uid });
    return NextResponse.json({ success: true, draft });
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

    const data = await req.json();
    await connectDB();

    const draft = await Draft.findOneAndUpdate(
      { uid: session.uid },
      {
        uid: session.uid,
        date: data.date,
        loc: data.loc,
        shift: data.shift,
        sales: data.sales,
        cash: data.cash || '',
        costs: data.costs || [],
        prevAmounts: data.prevAmounts || [],
        noteData: data.noteData || {},
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({ success: true, draft, message: 'Draft saved' });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    await Draft.findOneAndDelete({ uid: session.uid });
    return NextResponse.json({ success: true, message: 'Draft cleared' });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
