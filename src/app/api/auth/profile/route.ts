import { NextResponse } from 'next/server';
import { getSessionUser, hashPassword } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import User from '@/models/User';

export async function PUT(req: Request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { fullName, username, password, photoURL } = await req.json();

    await connectDB();
    const updateData: any = {};
    if (fullName) updateData.fullName = fullName.trim();
    if (photoURL !== undefined) updateData.photoURL = photoURL;

    // Handle username change
    if (username !== undefined) {
      const trimmed = username.trim().toLowerCase();
      if (trimmed) {
        // Check uniqueness — exclude the current user
        const taken = await User.findOne({ username: trimmed, _id: { $ne: session.uid } });
        if (taken) {
          return NextResponse.json(
            { success: false, message: 'That username is already taken. Please choose another.' },
            { status: 400 }
          );
        }
        // Basic validation: only alphanumeric + underscore, 3–20 chars
        if (!/^[a-z0-9_]{3,20}$/.test(trimmed)) {
          return NextResponse.json(
            {
              success: false,
              message: 'Username must be 3–20 characters, letters/numbers/underscore only.',
            },
            { status: 400 }
          );
        }
        updateData.username = trimmed;
      } else {
        // Allow clearing username
        updateData.username = null;
      }
    }

    if (password && password.trim().length >= 4) {
      updateData.password = await hashPassword(password.trim());
    }


    const updatedUser = await User.findByIdAndUpdate(session.uid, updateData, { new: true }).select(
      '-password'
    );

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        uid: updatedUser!._id.toString(),
        fullName: updatedUser!.fullName,
        username: (updatedUser as any).username || null,
        email: updatedUser!.email,
        role: updatedUser!.role,
        position: updatedUser!.position,
        counterLoc: updatedUser!.counterLoc,
        photoURL: updatedUser!.photoURL,
        status: updatedUser!.status,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
