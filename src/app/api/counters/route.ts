import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Counter from '@/models/Counter';

export async function GET() {
  try {
    await connectDB();
    const counters = await Counter.find({ isActive: true }).sort({ name: 1 });
    return NextResponse.json({ success: true, counters });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Admin only' }, { status: 403 });
    }

    const { name } = await req.json();
    if (!name || !name.trim()) {
      return NextResponse.json({ success: false, message: 'Counter name required' }, { status: 400 });
    }

    await connectDB();
    const counter = await Counter.findOneAndUpdate(
      { name: name.trim() },
      { name: name.trim(), isActive: true },
      { upsert: true, new: true }
    );

    return NextResponse.json({ success: true, counter, message: 'Counter added' });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Admin only' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const name = searchParams.get('name');

    if (!name) {
      return NextResponse.json({ success: false, message: 'Name parameter required' }, { status: 400 });
    }

    await connectDB();
    await Counter.findOneAndDelete({ name });

    return NextResponse.json({ success: true, message: 'Counter deleted' });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
