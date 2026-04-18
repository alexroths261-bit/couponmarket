import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/session';

// GET - Get single transaction details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }
    
    const { id } = await params;
    
    const transaction = await db.transaction.findUnique({
      where: { id },
      include: {
        coupon: {
          include: {
            seller: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        buyer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        seller: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
    
    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }
    
    // Only allow buyer or seller to view
    if (transaction.buyerId !== user.id && transaction.sellerId !== user.id) {
      return NextResponse.json(
        { error: 'Not authorized' },
        { status: 403 }
      );
    }
    
    return NextResponse.json({ transaction });
  } catch (error) {
    console.error('Get transaction error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update transaction status
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }
    
    const { id } = await params;
    const body = await request.json();
    const { status, paymentId, orderId } = body;
    
    const existingTransaction = await db.transaction.findUnique({
      where: { id },
      include: { coupon: true },
    });
    
    if (!existingTransaction) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }
    
    // Only allow buyer or seller to update
    if (existingTransaction.buyerId !== user.id && existingTransaction.sellerId !== user.id) {
      return NextResponse.json(
        { error: 'Not authorized' },
        { status: 403 }
      );
    }
    
    const updateData: any = {};
    
    if (status) updateData.status = status;
    if (paymentId) updateData.paymentId = paymentId;
    if (orderId) updateData.orderId = orderId;
    
    // If marking as paid, also update coupon status
    if (status === 'paid') {
      // Use a transaction to ensure data consistency
      const result = await db.$transaction(async (tx) => {
        const updatedTransaction = await tx.transaction.update({
          where: { id },
          data: updateData,
          include: {
            coupon: {
              include: {
                seller: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                  },
                },
              },
            },
            buyer: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            seller: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        });
        
        // Update coupon status to sold
        await tx.coupon.update({
          where: { id: existingTransaction.couponId },
          data: { status: 'sold' },
        });
        
        return updatedTransaction;
      });
      
      return NextResponse.json({ transaction: result });
    }
    
    const transaction = await db.transaction.update({
      where: { id },
      data: updateData,
      include: {
        coupon: {
          include: {
            seller: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        buyer: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        seller: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
    
    return NextResponse.json({ transaction });
  } catch (error) {
    console.error('Update transaction error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
