import { NextRequest, NextResponse } from 'next/server';
import { getUserFollowers } from '@/lib/neynar';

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
    
    const result = await getUserFollowers(fidNumber);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching user followers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user followers' },
      { status: 500 }
    );
  }
}
