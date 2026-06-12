import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '../../../lib/auth';

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    return NextResponse.json({ user: session });
  } catch (error: any) {
    console.error('Session retrieval API Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
