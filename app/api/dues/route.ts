import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Due from '@/models/Due';

export async function GET() {
  try {
    await connectToDatabase();
    const dues = await Due.find({}).sort({ dueDate: 1 });
    return NextResponse.json(dues);
  } catch (error: unknown) {
    console.error('Error in GET /api/dues:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ 
      error: 'Database Connection Failed', 
      details: errorMessage 
    }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const newDue = await Due.create(body);
    return NextResponse.json(newDue, { status: 201 });
  } catch (error) {
    console.error('Error in POST /api/dues:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
