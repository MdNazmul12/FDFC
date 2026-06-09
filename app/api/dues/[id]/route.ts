import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Due from '@/models/Due';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectToDatabase();
    const body = await request.json();
    const updatedDue = await Due.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });
    
    if (!updatedDue) {
      return NextResponse.json({ error: 'Due not found' }, { status: 404 });
    }
    
    return NextResponse.json(updatedDue);
  } catch (error) {
    console.error('Error in PATCH /api/dues/[id]:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectToDatabase();
    const deletedDue = await Due.findByIdAndDelete(id);
    
    if (!deletedDue) {
      return NextResponse.json({ error: 'Due not found' }, { status: 404 });
    }
    
    return NextResponse.json({ message: 'Due deleted successfully' });
  } catch (error) {
    console.error('Error in DELETE /api/dues/[id]:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
