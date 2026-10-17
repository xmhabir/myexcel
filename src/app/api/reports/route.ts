import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Report from '@/models/Report';

// Helper to automatically keep at most 7 reports in the database
export async function enforceMaxReports(uid?: string) {
  try {
    await connectDB();

    // 1. Enforce globally across the database so total documents never exceed 7
    const allReports = await Report.find({})
      .sort({ _id: -1 })
      .select('_id')
      .lean();

    if (allReports.length > 7) {
      const toDeleteIds = allReports.slice(7).map((r) => r._id);
      const res = await Report.deleteMany({ _id: { $in: toDeleteIds } });
      console.log(`[DB Auto-Prune] Deleted ${res.deletedCount} old files from DB. Exactly 7 files kept.`);
    }

    // 2. Also enforce per user if uid provided
    if (uid) {
      const userReports = await Report.find({ uid })
        .sort({ _id: -1 })
        .select('_id')
        .lean();

      if (userReports.length > 7) {
        const toDeleteIds = userReports.slice(7).map((r) => r._id);
        const res = await Report.deleteMany({ _id: { $in: toDeleteIds } });
        console.log(`[User Auto-Prune] Deleted ${res.deletedCount} old user files. Exactly 7 files kept.`);
      }
    }
  } catch (err) {
    console.error('Error enforcing max 7 reports in db:', err);
  }
}

export async function GET(req: Request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const date = searchParams.get('date');
    const staff = searchParams.get('staff');
    const scope = searchParams.get('scope'); // 'my' | 'admin'

    await connectDB();

    const query: any = {};

    if (session.role !== 'admin' || scope === 'my') {
      query.uid = session.uid;
    } else {
      if (staff) {
        query.manager = staff;
      }
    }

    if (date) {
      query.date = date;
    }

    const reports = await Report.find(query).sort({ date: -1, sheetTS: -1 }).limit(7).lean();

    return NextResponse.json({ success: true, reports });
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

    const now = new Date();
    const sheetTime =
      data.sheetTime ||
      now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });

    // Validate and compute totals
    const sales = Number(data.sales) || 0;
    const costs = Array.isArray(data.costs) ? data.costs : [];
    const prevAmounts = Array.isArray(data.prevAmounts) ? data.prevAmounts : [];
    const loanGiven = Array.isArray(data.loanGiven) ? data.loanGiven : [];

    let totalPrev = 0;
    prevAmounts.forEach((p: any) => {
      const r = Number(p.r) || (String(p.d || '').trim().match(/^-?[0-9]+(\.[0-9]+)?$/) ? Number(p.d) : 0);
      totalPrev += r;
    });

    let totalLoanGiven = 0;
    loanGiven.forEach((l: any) => {
      const r = Number(l.r) || (String(l.d || '').trim().match(/^-?[0-9]+(\.[0-9]+)?$/) ? Number(l.d) : 0);
      totalLoanGiven += r;
    });

    let totalCost = 0;
    costs.forEach((c: any) => {
      totalCost += (Number(c.q) || 0) * (Number(c.r) || 0);
    });

    const noteData = data.noteData || {};

    const useable = sales + totalPrev;
    const deposit = useable - totalCost - totalLoanGiven;

    // Main Cash is independent of Note Calculator (Note Calculator is just a desk tool)
    const mainCash =
      data.cash !== undefined && data.cash !== null && data.cash !== ''
        ? Number(data.cash) || 0
        : deposit;
    const due = Number((deposit - mainCash).toFixed(2));

    const report = await Report.create({
      uid: session.uid,
      manager: session.fullName,
      date: data.date || now.toISOString().split('T')[0],
      shift: data.shift || 'Morning',
      sheetTime,
      sheetTS: Date.now(),
      loc: data.loc || session.counterLoc || 'Counter',
      sales,
      cash: mainCash,
      due,
      cost: totalCost,
      useable,
      deposit,
      costs,
      prevAmounts,
      loanGiven,
      noteData,
    });

    // Automatically enforce 7-file maximum limit in database
    await enforceMaxReports(session.uid);

    return NextResponse.json({ success: true, report, message: 'Statement saved successfully' });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
