# CouponMarket 🎟️

A demo marketplace for buying and selling discount coupons from Paytm, Google Pay, Amazon, PhonePe, and more.

![CouponMarket](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38B2AC?style=flat-square&logo=tailwind-css)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?style=flat-square&logo=prisma)

## ✨ Features

- **User Authentication** - Login/Signup with email & password
- **Coupon Listing** - Post coupons with code, description, category, price, expiry, and image
- **Marketplace** - Browse and filter coupons by app, category, or search
- **Razorpay Integration** - Payment gateway with QR code support
- **Transaction Tracking** - Complete ledger of all purchases and sales
- **Redemption Guide** - Step-by-step instructions for using coupons
- **Responsive Design** - Works on mobile and desktop

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ or Bun
- npm, yarn, or bun

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/couponmarket.git
cd couponmarket

# Install dependencies
npm install
# or
bun install

# Copy environment variables
cp .env.example .env

# Setup database
npm run db:push
npm run db:seed  # Optional: Load demo data

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📱 Demo Accounts

| Email | Password | Description |
|-------|----------|-------------|
| `seller@demo.com` | `demo123` | Has 6 posted coupons |
| `buyer@demo.com` | `demo123` | For testing purchases |

## 🎫 Sample Coupons

6 demo coupons are pre-loaded:

| Code | App | Discount | Price |
|------|-----|----------|-------|
| PAYTM100 | Paytm | ₹100 grocery cashback | ₹10 |
| GPAY50 | Google Pay | ₹50 bill payment off | ₹5 |
| AMZT20 | Amazon | 20% electronics off | ₹50 |
| FOOD200 | Paytm | ₹200 food delivery off | ₹20 |
| TRAVEL15 | PhonePe | 15% flight booking off | ₹75 |
| FASHION500 | Amazon | ₹500 fashion discount | ₹30 |

## ⚙️ Configuration

### Environment Variables

Create a `.env` file with:

```env
# Database (SQLite for local, Postgres for production)
DATABASE_URL="file:./db/custom.db"

# Razorpay (Get from https://razorpay.com)
RAZORPAY_KEY_ID="rzp_test_xxxxx"
RAZORPAY_KEY_SECRET="your_secret_key"

# Session Secret (generate a random 32+ char string)
SESSION_SECRET="your-super-secret-key-change-in-production"
```

### Razorpay Setup

1. Create account at [Razorpay](https://razorpay.com)
2. Get your API keys from Dashboard → Settings → API Keys
3. Add keys to `.env` file

**Demo Mode**: The app works without real Razorpay keys - it will simulate payments.

## 🏗️ Project Structure

```
src/
├── app/
│   ├── page.tsx           # Main SPA frontend
│   ├── layout.tsx         # Root layout
│   └── api/               # API routes
│       ├── auth/          # Login, Signup, Logout, Me
│       ├── coupons/       # CRUD operations
│       ├── transactions/  # Transaction management
│       └── payment/       # Razorpay integration
├── lib/
│   ├── db.ts              # Prisma client
│   ├── session.ts         # JWT session handling
│   ├── auth.ts            # Password hashing
│   └── razorpay.ts        # Razorpay API wrapper
├── components/ui/         # shadcn/ui components
└── hooks/                 # React hooks

prisma/
├── schema.prisma          # Database schema
└── seed.ts                # Demo data seeder
```

## 🚢 Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project on [Vercel](https://vercel.com)
3. Add environment variables
4. Deploy!

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions.

### Database for Production

For Vercel deployment, use a cloud database:

- **Vercel Postgres** - Easiest, built into Vercel
- **Neon** - Serverless Postgres (free tier)
- **PlanetScale** - Serverless MySQL
- **Supabase** - Postgres with auth & storage

## 🛠️ Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS 4
- **UI Components**: shadcn/ui, Lucide Icons
- **Backend**: Next.js API Routes
- **Database**: Prisma ORM (SQLite/Postgres)
- **Authentication**: JWT with iron-session
- **Payments**: Razorpay

## 📝 License

MIT License - feel free to use for your projects!

## 🤝 Contributing

Contributions are welcome! Please open an issue or submit a pull request.

---

Built with ❤️ using Next.js and shadcn/ui
