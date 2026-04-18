import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/session';

// GET - Get single coupon details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const coupon = await db.coupon.findUnique({
      where: { id },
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
    
    if (!coupon) {
      return NextResponse.json(
        { error: 'Coupon not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ coupon });
  } catch (error) {
    console.error('Get coupon error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update coupon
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
    
    const existingCoupon = await db.coupon.findUnique({
      where: { id },
    });
    
    if (!existingCoupon) {
      return NextResponse.json(
        { error: 'Coupon not found' },
        { status: 404 }
      );
    }
    
    if (existingCoupon.sellerId !== user.id) {
      return NextResponse.json(
        { error: 'Not authorized to update this coupon' },
        { status: 403 }
      );
    }
    
    const updateData: any = {};
    
    if (body.code) updateData.code = body.code;
    if (body.description) updateData.description = body.description;
    if (body.category) updateData.category = body.category;
    if (body.app) updateData.app = body.app;
    if (body.discountType) updateData.discountType = body.discountType;
    if (body.discountValue !== undefined) updateData.discountValue = body.discountValue;
    if (body.expiryDate) updateData.expiryDate = new Date(body.expiryDate);
    if (body.price) updateData.price = parseFloat(body.price);
    if (body.originalPrice !== undefined) updateData.originalPrice = parseFloat(body.originalPrice);
    if (body.image !== undefined) updateData.image = body.image;
    if (body.status) updateData.status = body.status;
    
    const coupon = await db.coupon.update({
      where: { id },
      data: updateData,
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
    console.error('Update coupon error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE - Delete coupon
export async function DELETE(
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
    
    const existingCoupon = await db.coupon.findUnique({
      where: { id },
    });
    
    if (!existingCoupon) {
      return NextResponse.json(
        { error: 'Coupon not found' },
        { status: 404 }
      );
    }
    
    if (existingCoupon.sellerId !== user.id) {
      return NextResponse.json(
        { error: 'Not authorized to delete this coupon' },
        { status: 403 }
      );
    }
    
    await db.coupon.delete({
      where: { id },
    });
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete coupon error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
