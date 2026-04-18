import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/session';

// GET - Get user's transactions (as buyer or seller)
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }
    
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role'); // 'buyer' or 'seller'
    
    const where: any = {};
    
    if (role === 'buyer') {
      where.buyerId = user.id;
    } else if (role === 'seller') {
      where.sellerId = user.id;
    } else {
      where.OR = [
        { buyerId: user.id },
        { sellerId: user.id },
      ];
    }
    
    const transactions = await db.transaction.findMany({
      where,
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
      orderBy: {
        createdAt: 'desc',
      },
    });
    
    return NextResponse.json({ transactions });
  } catch (error) {
    console.error('Get transactions error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create new transaction (when buying)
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
    const { couponId, paymentMethod } = body;
    
    if (!couponId) {
      return NextResponse.json(
        { error: 'Coupon ID is required' },
        { status: 400 }
      );
    }
    
    const coupon = await db.coupon.findUnique({
      where: { id: couponId },
      include: {
        seller: true,
      },
    });
    
    if (!coupon) {
      return NextResponse.json(
        { error: 'Coupon not found' },
        { status: 404 }
      );
    }
    
    if (coupon.status !== 'active') {
      return NextResponse.json(
        { error: 'Coupon is not available for purchase' },
        { status: 400 }
      );
    }
    
    if (coupon.sellerId === user.id) {
      return NextResponse.json(
        { error: 'You cannot buy your own coupon' },
        { status: 400 }
      );
    }
    
    // Check if user already bought this coupon
    const existingTransaction = await db.transaction.findFirst({
      where: {
        couponId,
        buyerId: user.id,
        status: { in: ['pending', 'paid'] },
      },
    });
    
    if (existingTransaction) {
      return NextResponse.json(
        { error: 'You already have a pending transaction for this coupon' },
        { status: 400 }
      );
    }
    
    const transaction = await db.transaction.create({
      data: {
        couponId,
        buyerId: user.id,
        sellerId: coupon.sellerId,
        amount: coupon.price,
        paymentMethod: paymentMethod || 'Razorpay',
        status: 'pending',
      },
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
    console.error('Create transaction error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
