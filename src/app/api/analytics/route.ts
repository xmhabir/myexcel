import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Report from '@/models/Report';
import User from '@/models/User';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const reports = await Report.find({});
    let totalSales = 0;
    let totalDue = 0;
    let totalCost = 0;
    let totalDeposit = 0;

    reports.forEach((r) => {
      totalSales += Number(r.sales || 0);
      totalDue += Number(r.due || 0);
      totalCost += Number(r.cost || 0);
      totalDeposit += Number(r.deposit || 0);
    });

    const staffCount = await User.countDocuments({ role: 'staff' });
    const activeStaffCount = await User.countDocuments({ role: 'staff', status: 'On' });

    // Recent 7 days breakdown
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const dateStr = sevenDaysAgo.toISOString().split('T')[0];

    const recentReports = await Report.find({ date: { $gte: dateStr } }).sort({ date: 1 });

    const dailyTrends: Record<string, { sales: number; due: number; cost: number }> = {};
    recentReports.forEach((r) => {
      if (!dailyTrends[r.date]) {
        dailyTrends[r.date] = { sales: 0, due: 0, cost: 0 };
      }
      dailyTrends[r.date].sales += Number(r.sales || 0);
      dailyTrends[r.date].due += Number(r.due || 0);
      dailyTrends[r.date].cost += Number(r.cost || 0);
    });

    return NextResponse.json({
      success: true,
      analytics: {
        totalSales,
        totalDue: Number(totalDue.toFixed(2)),
        totalCost,
        totalDeposit,
        totalReports: reports.length,
        staffCount,
        activeStaffCount,
        dailyTrends,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
