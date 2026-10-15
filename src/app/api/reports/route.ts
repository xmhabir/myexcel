import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Report from '@/models/Report';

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

    const reports = await Report.find(query).sort({ date: -1, sheetTS: -1 }).limit(100);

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

    let totalPrev = 0;
    prevAmounts.forEach((p: any) => {
      totalPrev += Number(p.r) || 0;
    });

    let totalCost = 0;
    costs.forEach((c: any) => {
      totalCost += (Number(c.q) || 0) * (Number(c.r) || 0);
    });

    const noteData = data.noteData || {};

    const useable = sales + totalPrev;
    const deposit = useable - totalCost;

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
      noteData,
    });

    return NextResponse.json({ success: true, report, message: 'Statement saved successfully' });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
