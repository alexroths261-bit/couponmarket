import { NextRequest, NextResponse } from 'next/server';
import { createRazorpayOrder, getRazorpayKeyId } from '@/lib/razorpay';
import { getCurrentUser } from '@/lib/session';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    const { transactionId } = body;
    
    if (!transactionId) {
      return NextResponse.json(
        { error: 'Transaction ID is required' },
        { status: 400 }
      );
    }
    
    const transaction = await db.transaction.findUnique({
      where: { id: transactionId },
      include: { coupon: true },
    });
    
    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }
    
    if (transaction.buyerId !== user.id) {
      return NextResponse.json(
        { error: 'Not authorized' },
        { status: 403 }
      );
    }
    
    if (transaction.status !== 'pending') {
      return NextResponse.json(
        { error: 'Transaction is not pending' },
        { status: 400 }
      );
    }
    
    const order = await createRazorpayOrder(
      transaction.amount,
      `txn_${transaction.id}`
    );
    
    // Update transaction with order ID
    await db.transaction.update({
      where: { id: transactionId },
      data: { orderId: order.id },
    });
    
    return NextResponse.json({
      order,
      keyId: getRazorpayKeyId(),
      amount: transaction.amount,
      coupon: transaction.coupon,
    });
  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
