import { NextRequest, NextResponse } from 'next/server';
import QRCode from 'qrcode';
import { getCurrentUser } from '@/lib/session';
import { db } from '@/lib/db';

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
      include: { coupon: true },
    });
    
    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      );
    }
    
    // Generate QR code data - UPI payment link format
    const upiLink = `upi://pay?pa=couponmarket@upi&pn=CouponMarket&am=${transaction.amount}&cu=INR&tn=Payment for ${transaction.coupon.code}`;
    
    const qrCodeDataUrl = await QRCode.toDataURL(upiLink, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
    });
    
    return NextResponse.json({
      qrCode: qrCodeDataUrl,
      upiLink,
      amount: transaction.amount,
    });
  } catch (error) {
    console.error('Generate QR error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
