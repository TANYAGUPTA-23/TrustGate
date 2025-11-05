import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const model = searchParams.get('model');

    if (!id || !model) {
      return NextResponse.json(
        { error: 'Missing id or model parameter' },
        { status: 400 }
      );
    }

    // Check if the model exists in Prisma
    if (!prisma[model]) {
      return NextResponse.json(
        { error: 'Invalid model name' },
        { status: 400 }
      );
    }

    // Delete the record
    const deletedRecord = await prisma[model].delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      data: deletedRecord,
    });
  } catch (error) {
    console.error('Delete error:', error);
    return NextResponse.json(
      { error: 'Failed to delete record', details: error.message },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
