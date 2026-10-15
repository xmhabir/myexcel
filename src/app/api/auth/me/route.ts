import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getSessionUser } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import User from '@/models/User';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ success: false, user: null });
    }

    await connectDB();
    const user = await User.findById(session.uid).select('-password');
    if (!user) {
      return NextResponse.json({ success: false, user: null });
    }

    if (user.status === 'Off' && user.role !== 'admin') {
      const cookieStore = await cookies();
      cookieStore.delete('auth_token');
      return NextResponse.json(
        { success: false, message: 'Account disabled', user: null },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        uid: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        position: user.position,
        counterLoc: user.counterLoc,
        photoURL: user.photoURL,
        status: user.status,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
