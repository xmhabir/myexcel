import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import User from '@/models/User';

export async function GET(req: Request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const username = (searchParams.get('username') || '').trim().toLowerCase();

    if (!username) {
      return NextResponse.json({ available: false, message: 'Username is required' });
    }

    if (!/^[a-z0-9_]{3,20}$/.test(username)) {
      return NextResponse.json({
        available: false,
        message: '3-20 chars, letters/numbers/underscore only',
      });
    }

    await connectDB();
    const taken = await User.findOne({ username, _id: { $ne: session.uid } });

    return NextResponse.json({
      available: !taken,
      message: taken ? 'Username is already taken' : 'Username is available ✓',
    });
  } catch (error: any) {
    return NextResponse.json({ available: false, message: error.message }, { status: 500 });
  }
}

