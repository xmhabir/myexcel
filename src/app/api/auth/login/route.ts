import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { comparePassword, signToken } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { identifier, email, password } = await req.json();

    // Accept either `identifier` (username or email) OR legacy `email` field
    const loginIdentifier = (identifier || email || '').trim();

    if (!loginIdentifier || !password) {
      return NextResponse.json(
        { success: false, message: 'Username/email and password are required' },
        { status: 400 }
      );
    }

    await connectDB();

    // Try username first, then email
    const isEmail = loginIdentifier.includes('@');
    let user = null;

    if (isEmail) {
      user = await User.findOne({ email: loginIdentifier.toLowerCase() });
    } else {
      user = await User.findOne({ username: loginIdentifier.toLowerCase() });
      if (!user) {
        user = await User.findOne({ email: loginIdentifier.toLowerCase() });
      }
    }

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Invalid username/email or password' },
        { status: 401 }
      );
    }

    if (user.status === 'Off' && user.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'Your account is deactivated. Contact Administrator.' },
        { status: 403 }
      );
    }

    const isMatch = await comparePassword(password, user.password!);
    if (!isMatch) {
      return NextResponse.json(
        { success: false, message: 'Invalid username/email or password' },
        { status: 401 }
      );
    }

    const token = signToken({
      uid: user._id.toString(),
      email: user.email,
      role: user.role,
      fullName: user.fullName,
      counterLoc: user.counterLoc,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        uid: user._id.toString(),
        fullName: user.fullName,
        username: user.username || null,
        email: user.email,
        role: user.role,
        position: user.position,
        counterLoc: user.counterLoc,
        photoURL: user.photoURL,
        status: user.status,
      },
    });

    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    return response;
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Server error' },
      { status: 500 }
    );
  }
}

