import { NextRequest, NextResponse } from 'next/server';
import { getUserCasts } from '@/lib/neynar';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const fid = searchParams.get('fid');
    
    if (!fid) {
      return NextResponse.json({ error: 'FID parameter is required' }, { status: 400 });
    }
    
    const fidNumber = parseInt(fid, 10);
    if (isNaN(fidNumber) || fidNumber <= 0) {
      return NextResponse.json({ error: 'Invalid FID' }, { status: 400 });
    }
    
    const result = await getUserCasts(fidNumber);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching user casts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user casts' },
      { status: 500 }
    );
  }
}
