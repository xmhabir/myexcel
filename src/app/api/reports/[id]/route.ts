import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Report from '@/models/Report';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();
    const report = await Report.findById(id);

    if (!report) {
      return NextResponse.json({ success: false, message: 'Report not found' }, { status: 404 });
    }

    if (session.role !== 'admin' && report.uid !== session.uid) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json({ success: true, report });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const data = await req.json();
    await connectDB();

    const existing = await Report.findById(id);
    if (!existing) {
      return NextResponse.json({ success: false, message: 'Report not found' }, { status: 404 });
    }

    if (session.role !== 'admin' && existing.uid !== session.uid) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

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

    const mainCash =
      data.cash !== undefined && data.cash !== null && data.cash !== ''
        ? Number(data.cash) || 0
        : deposit;
    const due = Number((deposit - mainCash).toFixed(2));

    const updated = await Report.findByIdAndUpdate(
      id,
      {
        date: data.date,
        shift: data.shift || existing.shift,
        loc: data.loc || existing.loc,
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
      },
      { new: true }
    );

    return NextResponse.json({
      success: true,
      report: updated,
      message: 'Report updated successfully',
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized.' },
        { status: 401 }
      );
    }

    const { id } = await params;
    await connectDB();

    const existing = await Report.findById(id);
    if (!existing) {
      return NextResponse.json({ success: true, message: 'Report already removed from DB' });
    }

    if (session.role !== 'admin' && existing.uid !== session.uid) {
      return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
    }

    await Report.findByIdAndDelete(id);

    return NextResponse.json({ success: true, message: 'Report deleted from database successfully' });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
