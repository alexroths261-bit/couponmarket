import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/session';

// GET - List all active coupons with filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const app = searchParams.get('app');
    const category = searchParams.get('category');
    const discountType = searchParams.get('discountType');
    const search = searchParams.get('search');
    const sellerId = searchParams.get('sellerId');
    
    const where: any = {
      status: 'active',
    };
    
    if (app && app !== 'all') {
      where.app = app;
    }
    
    if (category && category !== 'all') {
      where.category = category;
    }
    
    if (discountType && discountType !== 'all') {
      where.discountType = discountType;
    }
    
    if (sellerId) {
      where.sellerId = sellerId;
      delete where.status; // Show all statuses for seller's own coupons
    }
    
    if (search) {
      where.OR = [
        { code: { contains: search } },
        { description: { contains: search } },
      ];
    }
    
    const coupons = await db.coupon.findMany({
      where,
      include: {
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
    
    return NextResponse.json({ coupons });
  } catch (error) {
    console.error('Get coupons error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create a new coupon listing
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
    const {
      code,
      description,
      category,
      app,
      discountType,
      discountValue,
      expiryDate,
      price,
      originalPrice,
      image,
    } = body;
    
    if (!code || !description || !category || !app || !discountType || !price) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    const coupon = await db.coupon.create({
      data: {
        code,
        description,
        category,
        app,
        discountType,
        discountValue: discountValue || null,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        price: parseFloat(price),
        originalPrice: originalPrice ? parseFloat(originalPrice) : null,
        image: image || null,
        sellerId: user.id,
      },
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
    
    return NextResponse.json({ coupon });
  } catch (error) {
    console.error('Create coupon error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
