import { NextRequest, NextResponse } from 'next/server';
import { getUserProfile } from '@/lib/neynar';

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
    
    const result = await getUserProfile(fidNumber);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user profile' },
      { status: 500 }
    );
  }
}
