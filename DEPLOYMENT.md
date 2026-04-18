# Deployment Guide

This guide will walk you through deploying CouponMarket to GitHub and Vercel.

## Prerequisites

- GitHub account
- Vercel account (free tier works)
- Git installed on your machine

---

## Step 1: Push to GitHub

### 1.1 Create a new GitHub repository

1. Go to [GitHub](https://github.com/new)
2. Create a new repository:
   - Name: `couponmarket`
   - Description: "A marketplace for buying and selling discount coupons"
   - Public or Private (your choice)
   - **Do NOT** initialize with README, .gitignore, or license (we have them already)
3. Click "Create repository"

### 1.2 Initialize Git and push

```bash
# Navigate to your project
cd /home/z/my-project

# Initialize git repository (if not already)
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: CouponMarket application"

# Add your GitHub repository as remote
git remote add origin https://github.com/YOUR_USERNAME/couponmarket.git

# Push to GitHub
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

---

## Step 2: Set Up Cloud Database

Since Vercel uses serverless functions, you need a cloud database. Here are the best options:

### Option A: Vercel Postgres (Recommended - Easiest)

1. Go to your [Vercel Dashboard](https://vercel.com/dashboard)
2. Go to Storage tab
3. Click "Create Database"
4. Select "Postgres"
5. Give it a name like `couponmarket-db`
6. Select a region close to your users
7. Click "Create"

### Option B: Neon (Free Tier)

1. Go to [Neon](https://neon.tech)
2. Sign up with GitHub
3. Create a new project
4. Copy the connection string

### Option C: Supabase (Free Tier)

1. Go to [Supabase](https://supabase.com)
2. Create a new project
3. Go to Settings > Database
4. Copy the connection string (URI format)

### Option D: PlanetScale (Free Tier)

1. Go to [PlanetScale](https://planetscale.com)
2. Create a new database
3. Get connection details

---

## Step 3: Update Prisma for Production

Update your `prisma/schema.prisma` to support both SQLite (development) and Postgres (production):

```prisma
datasource db {
  provider = "postgresql"  // Change to postgresql for production
  url      = env("DATABASE_URL")
}
```

Or use a dynamic provider:

```prisma
datasource db {
  provider  = "sqlite"      // Keep for local dev
  url       = env("DATABASE_URL")
}
```

For Vercel with Postgres, update to:

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_DATABASE_URL")  // For Neon/Vercel Postgres
}
```

---

## Step 4: Deploy to Vercel

### 4.1 Connect GitHub to Vercel

1. Go to [Vercel](https://vercel.com)
2. Sign up/Login with GitHub
3. Click "Add New..." > "Project"
4. Import your `couponmarket` repository from GitHub
5. Click "Import"

### 4.2 Configure Project

| Setting | Value |
|---------|-------|
| Framework Preset | Next.js |
| Root Directory | ./ |
| Build Command | `npm run build` (default) |
| Output Directory | `.next` (default) |

### 4.3 Add Environment Variables

Click "Environment Variables" and add:

| Name | Value | Where to get |
|------|-------|--------------|
| `DATABASE_URL` | `postgresql://...` | From your database provider |
| `RAZORPAY_KEY_ID` | `rzp_live_xxx` or `rzp_test_xxx` | [Razorpay Dashboard](https://dashboard.razorpay.com) |
| `RAZORPAY_KEY_SECRET` | Your secret key | Razorpay Dashboard |
| `SESSION_SECRET` | Random 32+ character string | Generate with `openssl rand -base64 32` |

**For Vercel Postgres**: The `DATABASE_URL` is automatically added when you connect the database.

### 4.4 Deploy

1. Click "Deploy"
2. Wait for build to complete (~2-3 minutes)
3. You'll get a URL like: `https://couponmarket-xxx.vercel.app`

---

## Step 5: Run Database Migrations

After deployment, you need to set up the database tables:

### Option 1: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Link your project
vercel link

# Run migrations
vercel env pull .env.local
npx prisma migrate dev --name init
npx prisma db push
```

### Option 2: Prisma with Direct URL

If using Neon or other providers with pooled connections:

```bash
# Set DIRECT_DATABASE_URL for migrations
npx prisma migrate deploy
```

### Option 3: Seed Data

```bash
# Run the seed script
npx tsx prisma/seed.ts
```

---

## Step 6: Verify Deployment

1. Visit your Vercel URL
2. Test the following:
   - [ ] Sign up for a new account
   - [ ] Login with created account
   - [ ] Post a new coupon
   - [ ] Browse the marketplace
   - [ ] Test the payment flow

---

## Troubleshooting

### Build Fails

1. Check build logs in Vercel dashboard
2. Ensure all environment variables are set
3. Make sure Prisma schema matches database provider

### Database Connection Errors

1. Verify `DATABASE_URL` is correct
2. For Vercel Postgres, ensure database is in the same region
3. For Neon, add `?sslmode=require` to connection string if needed

### Prisma Errors

1. Run `prisma generate` before build
2. Use `prisma db push` instead of migrations for quick fixes
3. Check database provider compatibility

### Session Issues

1. Ensure `SESSION_SECRET` is set and at least 32 characters
2. Check cookies are being set properly in browser dev tools

---

## Custom Domain (Optional)

1. Go to your Vercel project settings
2. Click "Domains"
3. Add your custom domain
4. Configure DNS records as instructed

---

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | Yes | Database connection string |
| `RAZORPAY_KEY_ID` | Yes | Razorpay API key ID |
| `RAZORPAY_KEY_SECRET` | Yes | Razorpay API secret |
| `SESSION_SECRET` | Yes | Secret for JWT signing |

---

## Continuous Deployment

Any push to your `main` branch will automatically deploy to Vercel!

```bash
git add .
git commit -m "Update feature"
git push origin main
```

Vercel will automatically build and deploy the changes.

---

## Need Help?

- [Vercel Documentation](https://vercel.com/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Next.js Documentation](https://nextjs.org/docs)
