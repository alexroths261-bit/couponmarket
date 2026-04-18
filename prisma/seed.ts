import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create demo users
  const passwordHash = await bcrypt.hash('demo123', 10);

  const user1 = await prisma.user.upsert({
    where: { email: 'seller@demo.com' },
    update: {},
    create: {
      email: 'seller@demo.com',
      password: passwordHash,
      name: 'Demo Seller',
      phone: '+91 9876543210',
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'buyer@demo.com' },
    update: {},
    create: {
      email: 'buyer@demo.com',
      password: passwordHash,
      name: 'Demo Buyer',
      phone: '+91 9876543211',
    },
  });

  console.log('Created users:', { user1: user1.email, user2: user2.email });

  // Create demo coupons
  const coupons = [
    {
      code: 'PAYTM100',
      description: '₹100 cashback on groceries orders above ₹500 on Paytm',
      category: 'groceries',
      app: 'Paytm',
      discountType: 'cashback',
      discountValue: '₹100',
      price: 10,
      originalPrice: 100,
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      sellerId: user1.id,
    },
    {
      code: 'GPAY50',
      description: '₹50 off on electricity bill payment via Google Pay',
      category: 'other',
      app: 'GooglePay',
      discountType: 'flat',
      discountValue: '₹50',
      price: 5,
      originalPrice: 50,
      expiryDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days
      sellerId: user1.id,
    },
    {
      code: 'AMZT20',
      description: '20% off on electronics up to ₹2000 on Amazon',
      category: 'electronics',
      app: 'Amazon',
      discountType: 'percentage',
      discountValue: '20%',
      price: 50,
      originalPrice: 2000,
      expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      sellerId: user1.id,
    },
    {
      code: 'FOOD200',
      description: '₹200 off on food delivery orders above ₹600',
      category: 'food',
      app: 'Paytm',
      discountType: 'flat',
      discountValue: '₹200',
      price: 20,
      originalPrice: 200,
      expiryDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days
      sellerId: user1.id,
    },
    {
      code: 'TRAVEL15',
      description: '15% off on flight bookings up to ₹1500',
      category: 'travel',
      app: 'PhonePe',
      discountType: 'percentage',
      discountValue: '15%',
      price: 75,
      originalPrice: 1500,
      expiryDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), // 20 days
      sellerId: user1.id,
    },
    {
      code: 'FASHION500',
      description: '₹500 off on fashion items above ₹2500 on Amazon',
      category: 'fashion',
      app: 'Amazon',
      discountType: 'flat',
      discountValue: '₹500',
      price: 30,
      originalPrice: 500,
      expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days
      sellerId: user1.id,
    },
  ];

  for (const coupon of coupons) {
    await prisma.coupon.upsert({
      where: { code: coupon.code },
      update: {},
      create: coupon,
    });
  }

  console.log('Created', coupons.length, 'demo coupons');
  console.log('Seeding completed!');
  console.log('\nDemo accounts:');
  console.log('- seller@demo.com (password: demo123)');
  console.log('- buyer@demo.com (password: demo123)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
