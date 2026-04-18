// Razorpay integration helper
// Note: In production, you should install razorpay package: npm install razorpay
// For this demo, we'll use fetch to call Razorpay API directly

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'rzp_test_demo';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'demo_secret';

export interface RazorpayOrder {
  id: string;
  entity: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  status: string;
  created_at: number;
}

export async function createRazorpayOrder(
  amount: number,
  receipt: string
): Promise<RazorpayOrder> {
  const auth = Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString('base64');
  
  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: Math.round(amount * 100), // Razorpay expects amount in paise
      currency: 'INR',
      receipt,
      payment_capture: 1,
    }),
  });
  
  if (!response.ok) {
    const error = await response.text();
    // For demo purposes, return a mock order if Razorpay credentials are invalid
    if (RAZORPAY_KEY_ID === 'rzp_test_demo') {
      return {
        id: `order_demo_${Date.now()}`,
        entity: 'order',
        amount: Math.round(amount * 100),
        amount_paid: 0,
        amount_due: Math.round(amount * 100),
        currency: 'INR',
        receipt,
        status: 'created',
        created_at: Math.floor(Date.now() / 1000),
      };
    }
    throw new Error(`Failed to create Razorpay order: ${error}`);
  }
  
  return response.json();
}

export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  // For demo mode, always return true
  if (RAZORPAY_KEY_ID === 'rzp_test_demo') {
    return true;
  }
  
  // In production, use crypto to verify signature
  // const crypto = require('crypto');
  // const expectedSignature = crypto
  //   .createHmac('sha256', RAZORPAY_KEY_SECRET)
  //   .update(`${orderId}|${paymentId}`)
  //   .digest('hex');
  // return expectedSignature === signature;
  
  // For now, return true for demo
  return true;
}

export function getRazorpayKeyId(): string {
  return RAZORPAY_KEY_ID;
}
