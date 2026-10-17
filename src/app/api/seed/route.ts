import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import Counter from '@/models/Counter';
import { hashPassword } from '@/lib/auth';

export async function GET() {
  try {
    await connectDB();

    // Check if admin exists
    const adminExists = await User.findOne({ role: 'admin' });
    let createdAdmin = false;
    if (!adminExists) {
      const hashedPassword = await hashPassword('admin123');
      await User.create({
        fullName: 'System Administrator',
        username: 'admin',
        email: 'admin@goldenline.com',
        password: hashedPassword,
        role: 'admin',
        position: 'Central Executive',
        counterLoc: 'Central Office (Dhaka)',
        status: 'On',
        photoURL: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      });
      createdAdmin = true;
    }

    // Check default staff
    const staffExists = await User.findOne({ email: 'staff@goldenline.com' });
    let createdStaff = false;
    if (!staffExists) {
      const hashedPassword = await hashPassword('staff123');
      await User.create({
        fullName: 'Md. Tariqul Islam',
        username: 'staff',
        email: 'staff@goldenline.com',
        password: hashedPassword,
        role: 'staff',
        position: 'Senior Cashier & Shift In-Charge',
        counterLoc: 'Gulistan BRTC CBS 01',
        status: 'On',
        photoURL: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      });
      createdStaff = true;
    }

    // Default counters in a single bulk query
    const defaultCounters = [
      'Gulistan BRTC CBS 01',
      'Gulistan BRTC CBS 02',
      'Gulistan Siddique Bazar AC 03',
      'Gulistan Star Bekary 04',
      'Kadamtoli 01 (Keraniganj)',
      'Hijoltola 01 (Keraniganj)',
      'Mohakhali Inter-district Terminal',
      'Sayedabad South Gate 02',
    ];

    const existingCounters = await Counter.find({ name: { $in: defaultCounters } }).select('name').lean();
    const existingNames = new Set(existingCounters.map((c) => c.name));
    const missingCounters = defaultCounters.filter((name) => !existingNames.has(name));

    let addedCounters = 0;
    if (missingCounters.length > 0) {
      await Counter.insertMany(missingCounters.map((name) => ({ name, isActive: true })));
      addedCounters = missingCounters.length;
    }

    return NextResponse.json({
      success: true,
      message: 'Database seeded successfully',
      createdAdmin,
      createdStaff,
      addedCounters,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Seeding failed' },
      { status: 500 }
    );
  }
}
