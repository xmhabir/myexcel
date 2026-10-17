import { NextResponse } from 'next/server';
import { getSessionUser, hashPassword } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import User from '@/models/User';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Admin only' }, { status: 403 });
    }

    await connectDB();
    let users = await User.find({}).select('-password').sort({ createdAt: -1 });

    // Ensure at least one staff employee exists so admin console is never empty
    const hasStaff = users.some((u) => u.role !== 'admin');
    if (!hasStaff) {
      const staffPass = await hashPassword('staff123');
      await User.create({
        fullName: 'Md. Tariqul Islam',
        username: 'staff',
        email: 'staff@goldenline.com',
        password: staffPass,
        role: 'staff',
        position: 'Senior Cashier & Shift In-Charge',
        counterLoc: 'Gulistan BRTC CBS 01',
        status: 'On',
        photoURL: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      });
      users = await User.find({}).select('-password').sort({ createdAt: -1 });
    }

    return NextResponse.json({ success: true, users });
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

    const { fullName, username, email, password, position, counterLoc, role } = await req.json();

    if (!fullName || !email || !password) {
      return NextResponse.json(
        { success: false, message: 'Full name, email, and password are required' },
        { status: 400 }
      );
    }

    await connectDB();
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return NextResponse.json(
        { success: false, message: 'User with this email already exists' },
        { status: 400 }
      );
    }

    // Check username uniqueness if provided
    if (username && username.trim()) {
      const existingUsername = await User.findOne({ username: username.toLowerCase().trim() });
      if (existingUsername) {
        return NextResponse.json(
          { success: false, message: 'Username is already taken' },
          { status: 400 }
        );
      }
    }

    const hashedPassword = await hashPassword(password);
    const newUser = await User.create({
      fullName: fullName.trim(),
      username: username ? username.toLowerCase().trim() : undefined,
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      position: position || 'Staff',
      counterLoc: counterLoc || '',
      role: role || 'staff',
      status: 'On',
      photoURL: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(fullName)}`,
    });

    return NextResponse.json({
      success: true,
      message: 'Staff registered successfully',
      user: {
        uid: newUser._id.toString(),
        fullName: newUser.fullName,
        username: newUser.username || null,
        email: newUser.email,
        position: newUser.position,
        counterLoc: newUser.counterLoc,
        role: newUser.role,
        status: newUser.status,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Admin only' }, { status: 403 });
    }

    const { id, fullName, username, email, counterLoc, position, status, photoURL, password } =
      await req.json();

    if (!id) {
      return NextResponse.json({ success: false, message: 'User ID is required' }, { status: 400 });
    }

    await connectDB();
    const updateData: any = {};
    if (fullName) updateData.fullName = fullName;
    if (username !== undefined) updateData.username = username ? username.toLowerCase().trim() : null;
    if (email) updateData.email = email.toLowerCase().trim();
    if (counterLoc !== undefined) updateData.counterLoc = counterLoc;
    if (position !== undefined) updateData.position = position;
    if (status) updateData.status = status;
    if (photoURL !== undefined) updateData.photoURL = photoURL;
    if (password && password.trim()) {
      updateData.password = await hashPassword(password.trim());
    }

    const updated = await User.findByIdAndUpdate(id, updateData, { new: true }).select('-password');

    return NextResponse.json({
      success: true,
      user: updated,
      message: 'Staff updated successfully',
    });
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
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, message: 'User ID required' }, { status: 400 });
    }

    if (id === session.uid) {
      return NextResponse.json(
        { success: false, message: 'Cannot delete your own admin account' },
        { status: 400 }
      );
    }

    await connectDB();
    await User.findByIdAndDelete(id);

    return NextResponse.json({ success: true, message: 'User deleted successfully' });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
