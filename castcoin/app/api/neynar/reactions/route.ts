import { NextRequest, NextResponse } from 'next/server';
import { getCastReactions } from '@/lib/neynar';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const castHash = searchParams.get('castHash');
    
    if (!castHash) {
      return NextResponse.json({ error: 'castHash parameter is required' }, { status: 400 });
    }
    
    const result = await getCastReactions(castHash);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching cast reactions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cast reactions' },
      { status: 500 }
    );
  }
}
