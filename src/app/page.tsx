'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Home, Wallet, ClipboardList, User, LogOut, Plus, Search, Filter, 
  ShoppingCart, QrCode, Copy, Check, Clock, CheckCircle, XCircle,
  Calendar, Tag, Store, ArrowRight, CreditCard, Image as ImageIcon,
  Gift, Percent, Truck, IndianRupee, X, ChevronRight, AlertCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Types
interface User {
  id: string;
  email: string;
  name: string | null;
  phone?: string | null;
  avatar?: string | null;
}

interface Coupon {
  id: string;
  code: string;
  description: string;
  category: string;
  app: string;
  discountType: string;
  discountValue?: string | null;
  expiryDate?: string | null;
  price: number;
  originalPrice?: number | null;
  image?: string | null;
  sellerId: string;
  status: string;
  createdAt: string;
  seller: {
    id: string;
    name: string | null;
    email: string;
  };
}

interface Transaction {
  id: string;
  couponId: string;
  buyerId: string;
  sellerId: string;
  amount: number;
  paymentMethod: string;
  paymentId?: string | null;
  status: string;
  createdAt: string;
  coupon: Coupon;
  buyer: {
    id: string;
    name: string | null;
    email: string;
  };
  seller: {
    id: string;
    name: string | null;
    email: string;
  };
}

// App color configurations
const appColors: Record<string, { bg: string; text: string; border: string }> = {
  Paytm: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  GooglePay: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
  Amazon: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  PhonePe: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  Other: { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' },
};

const categoryIcons: Record<string, any> = {
  food: '🍔',
  electronics: '📱',
  groceries: '🛒',
  fashion: '👕',
  travel: '✈️',
  other: '📦',
};

export default function CouponMarketplace() {
  // State
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('marketplace');
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [myCoupons, setMyCoupons] = useState<Coupon[]>([]);
  
  // Auth state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authForm, setAuthForm] = useState({ email: '', password: '', name: '' });
  const [authLoading, setAuthLoading] = useState(false);
  
  // Post coupon state
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [couponForm, setCouponForm] = useState({
    code: '',
    description: '',
    category: 'other',
    app: 'Other',
    discountType: 'flat',
    discountValue: '',
    expiryDate: '',
    price: '',
    originalPrice: '',
    image: '',
  });
  const [postLoading, setPostLoading] = useState(false);
  
  // Buy modal state
  const [buyModalOpen, setBuyModalOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentQR, setPaymentQR] = useState<string | null>(null);
  
  // Filters
  const [filters, setFilters] = useState({ app: 'all', category: 'all', search: '' });
  
  // Redemption guide
  const [redeemGuideOpen, setRedeemGuideOpen] = useState(false);
  const [redeemCoupon, setRedeemCoupon] = useState<Coupon | null>(null);
  
  const { toast } = useToast();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Fetch current user on mount
  useEffect(() => {
    fetchUser();
  }, []);

  // Fetch coupons when user logs in or filters change
  useEffect(() => {
    if (user) {
      fetchCoupons();
      fetchTransactions();
      fetchMyCoupons();
    }
  }, [user, filters]);

  // API Functions
  const fetchUser = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
    } catch (error) {
      console.error('Failed to fetch user:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCoupons = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.app !== 'all') params.append('app', filters.app);
      if (filters.category !== 'all') params.append('category', filters.category);
      if (filters.search) params.append('search', filters.search);
      
      const res = await fetch(`/api/coupons?${params}`);
      if (res.ok) {
        const data = await res.json();
        setCoupons(data.coupons);
      }
    } catch (error) {
      console.error('Failed to fetch coupons:', error);
    }
  };

  const fetchTransactions = async () => {
    try {
      const res = await fetch('/api/transactions');
      if (res.ok) {
        const data = await res.json();
        setTransactions(data.transactions);
      }
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    }
  };

  const fetchMyCoupons = async () => {
    try {
      const res = await fetch(`/api/coupons?sellerId=${user?.id}`);
      if (res.ok) {
        const data = await res.json();
        setMyCoupons(data.coupons);
      }
    } catch (error) {
      console.error('Failed to fetch my coupons:', error);
    }
  };

  // Auth handlers
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    
    try {
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/signup';
      const body = authMode === 'login' 
        ? { email: authForm.email, password: authForm.password }
        : authForm;
      
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setUser(data.user);
        setAuthModalOpen(false);
        setAuthForm({ email: '', password: '', name: '' });
        toast({
          title: authMode === 'login' ? 'Welcome back!' : 'Account created!',
          description: `Logged in as ${data.user.email}`,
        });
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Authentication failed',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Something went wrong',
        variant: 'destructive',
      });
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      setCoupons([]);
      setTransactions([]);
      setMyCoupons([]);
      toast({ title: 'Logged out successfully' });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to logout',
        variant: 'destructive',
      });
    }
  };

  // Post coupon handler
  const handlePostCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setPostLoading(true);
    
    try {
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...couponForm,
          price: parseFloat(couponForm.price),
          originalPrice: couponForm.originalPrice ? parseFloat(couponForm.originalPrice) : null,
        }),
      });
      
      const data = await res.json();
      
      if (res.ok) {
        toast({
          title: 'Coupon listed!',
          description: `Your coupon ${data.coupon.code} is now live`,
        });
        setPostModalOpen(false);
        setCouponForm({
          code: '',
          description: '',
          category: 'other',
          app: 'Other',
          discountType: 'flat',
          discountValue: '',
          expiryDate: '',
          price: '',
          originalPrice: '',
          image: '',
        });
        fetchMyCoupons();
        fetchCoupons();
      } else {
        toast({
          title: 'Error',
          description: data.error || 'Failed to post coupon',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Something went wrong',
        variant: 'destructive',
      });
    } finally {
      setPostLoading(false);
    }
  };

  // Buy coupon handler
  const handleBuyCoupon = async (coupon: Coupon) => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    
    setSelectedCoupon(coupon);
    setBuyModalOpen(true);
    setPaymentQR(null);
  };

  // Create transaction and get payment order
  const handleProceedToPayment = async () => {
    if (!selectedCoupon) return;
    setPaymentLoading(true);
    
    try {
      // Create transaction
      const txnRes = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ couponId: selectedCoupon.id, paymentMethod: 'Razorpay' }),
      });
      
      const txnData = await txnRes.json();
      
      if (!txnRes.ok) {
        throw new Error(txnData.error || 'Failed to create transaction');
      }
      
      // Create Razorpay order
      const orderRes = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactionId: txnData.transaction.id }),
      });
      
      const orderData = await orderRes.json();
      
      if (!orderRes.ok) {
        throw new Error(orderData.error || 'Failed to create order');
      }
      
      // Generate QR for payment
      const qrRes = await fetch(`/api/payment/qr/${txnData.transaction.id}`);
      const qrData = await qrRes.json();
      
      if (qrRes.ok) {
        setPaymentQR(qrData.qrCode);
      }
      
      // For demo mode, simulate payment
      if (orderData.keyId === 'rzp_test_demo') {
        // Show QR code option
        toast({
          title: 'Demo Mode',
          description: 'Click "Simulate Payment" to complete the purchase',
        });
      } else {
        // Open Razorpay checkout
        const rzp = new (window as any).Razorpay({
          key_id: orderData.keyId,
          order_id: orderData.order.id,
          amount: orderData.order.amount,
          currency: 'INR',
          name: 'CouponMarket',
          description: `Purchase ${selectedCoupon.code}`,
          handler: async (response: any) => {
            // Verify payment
            const verifyRes = await fetch('/api/payment/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
                transactionId: txnData.transaction.id,
              }),
            });
            
            if (verifyRes.ok) {
              toast({
                title: 'Payment successful!',
                description: 'You can now redeem your coupon',
              });
              setBuyModalOpen(false);
              fetchTransactions();
              fetchCoupons();
            }
          },
        });
        rzp.open();
      }
      
      // Store transaction ID for demo payment
      (window as any).currentTransactionId = txnData.transaction.id;
      
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to process payment',
        variant: 'destructive',
      });
    } finally {
      setPaymentLoading(false);
    }
  };

  // Simulate payment for demo
  const handleSimulatePayment = async () => {
    const transactionId = (window as any).currentTransactionId;
    if (!transactionId) return;
    
    setPaymentLoading(true);
    
    try {
      const res = await fetch('/api/payment/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: 'demo_order',
          paymentId: `demo_payment_${Date.now()}`,
          signature: 'demo_signature',
          transactionId,
        }),
      });
      
      if (res.ok) {
        toast({
          title: 'Payment successful!',
          description: 'You can now redeem your coupon',
        });
        setBuyModalOpen(false);
        fetchTransactions();
        fetchCoupons();
      } else {
        const data = await res.json();
        throw new Error(data.error);
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Payment verification failed',
        variant: 'destructive',
      });
    } finally {
      setPaymentLoading(false);
    }
  };

  // Copy coupon code
  const copyCode = async (code: string) => {
    await navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
    toast({ title: 'Code copied!', description: code });
  };

  // Show redemption guide
  const showRedemptionGuide = (coupon: Coupon) => {
    setRedeemCoupon(coupon);
    setRedeemGuideOpen(true);
  };

  // Update transaction status
  const updateTransactionStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      
      if (res.ok) {
        toast({ title: 'Status updated!' });
        fetchTransactions();
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update status',
        variant: 'destructive',
      });
    }
  };

  // Delete coupon
  const deleteCoupon = async (id: string) => {
    try {
      const res = await fetch(`/api/coupons/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast({ title: 'Coupon deleted' });
        fetchMyCoupons();
        fetchCoupons();
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete coupon',
        variant: 'destructive',
      });
    }
  };

  // Handle image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCouponForm({ ...couponForm, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  // Status badge color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-700';
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'redeemed': return 'bg-blue-100 text-blue-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      case 'active': return 'bg-green-100 text-green-700';
      case 'sold': return 'bg-gray-100 text-gray-700';
      case 'expired': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600">Loading CouponMarket...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Tag className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">CouponMarket</h1>
                <p className="text-xs text-gray-500">Buy & Sell Discount Coupons</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {user ? (
                <>
                  <Button 
                    onClick={() => setPostModalOpen(true)}
                    className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Post Coupon
                  </Button>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-100">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={user.avatar || undefined} />
                      <AvatarFallback className="bg-blue-500 text-white">
                        {user.name?.[0] || user.email[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium hidden sm:inline">{user.name || user.email.split('@')[0]}</span>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleLogout}>
                      <LogOut className="w-4 h-4" />
                    </Button>
                  </div>
                </>
              ) : (
                <Button onClick={() => setAuthModalOpen(true)} variant="outline">
                  <User className="w-4 h-4 mr-2" />
                  Sign In
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3 bg-white/80 backdrop-blur">
            <TabsTrigger value="marketplace" className="flex items-center gap-2">
              <Home className="w-4 h-4" />
              Marketplace
            </TabsTrigger>
            <TabsTrigger value="my-listings" className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4" />
              My Listings
            </TabsTrigger>
            <TabsTrigger value="transactions" className="flex items-center gap-2">
              <Wallet className="w-4 h-4" />
              Transactions
            </TabsTrigger>
          </TabsList>

          {/* Marketplace Tab */}
          <TabsContent value="marketplace" className="space-y-6">
            {/* Search and Filters */}
            <Card className="bg-white/80 backdrop-blur">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      placeholder="Search coupons..."
                      className="pl-10"
                      value={filters.search}
                      onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    />
                  </div>
                  <Select value={filters.app} onValueChange={(v) => setFilters({ ...filters, app: v })}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                      <SelectValue placeholder="Select App" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Apps</SelectItem>
                      <SelectItem value="Paytm">Paytm</SelectItem>
                      <SelectItem value="GooglePay">Google Pay</SelectItem>
                      <SelectItem value="Amazon">Amazon</SelectItem>
                      <SelectItem value="PhonePe">PhonePe</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={filters.category} onValueChange={(v) => setFilters({ ...filters, category: v })}>
                    <SelectTrigger className="w-full sm:w-[180px]">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      <SelectItem value="food">🍔 Food</SelectItem>
                      <SelectItem value="electronics">📱 Electronics</SelectItem>
                      <SelectItem value="groceries">🛒 Groceries</SelectItem>
                      <SelectItem value="fashion">👕 Fashion</SelectItem>
                      <SelectItem value="travel">✈️ Travel</SelectItem>
                      <SelectItem value="other">📦 Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Coupons Grid */}
            {coupons.length === 0 ? (
              <Card className="bg-white/80 backdrop-blur">
                <CardContent className="py-12 text-center">
                  <Gift className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No coupons found</h3>
                  <p className="text-gray-500 mb-4">Be the first to list a coupon!</p>
                  {user && (
                    <Button onClick={() => setPostModalOpen(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Post Your First Coupon
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {coupons.map((coupon) => (
                  <Card key={coupon.id} className={`bg-white/80 backdrop-blur hover:shadow-lg transition-all ${appColors[coupon.app]?.border || 'border-gray-200'} border-2`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{categoryIcons[coupon.category] || '📦'}</span>
                          <Badge variant="secondary" className={appColors[coupon.app]?.bg}>
                            {coupon.app}
                          </Badge>
                        </div>
                        <Badge className={getStatusColor(coupon.status)}>
                          {coupon.status}
                        </Badge>
                      </div>
                      <CardTitle className="text-lg font-bold mt-2">{coupon.code}</CardTitle>
                      <CardDescription className="line-clamp-2">{coupon.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {coupon.image && (
                        <img src={coupon.image} alt="Coupon" className="w-full h-32 object-contain rounded-lg bg-gray-50" />
                      )}
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-1 text-gray-600">
                          <Percent className="w-4 h-4" />
                          <span>{coupon.discountType === 'percentage' ? `${coupon.discountValue}% Off` : coupon.discountType === 'flat' ? `₹${coupon.discountValue || 'Flat'} Off` : coupon.discountType}</span>
                        </div>
                        {coupon.expiryDate && (
                          <div className="flex items-center gap-1 text-gray-500">
                            <Calendar className="w-4 h-4" />
                            <span>{new Date(coupon.expiryDate).toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t">
                        <div className="flex items-center gap-2">
                          <Avatar className="w-6 h-6">
                            <AvatarFallback className="text-xs bg-gray-200">
                              {coupon.seller.name?.[0] || 'U'}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm text-gray-600">{coupon.seller.name || 'Anonymous'}</span>
                        </div>
                        <div className="text-lg font-bold text-green-600 flex items-center">
                          <IndianRupee className="w-4 h-4" />
                          {coupon.price}
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => copyCode(coupon.code)}
                      >
                        {copiedCode === coupon.code ? (
                          <Check className="w-4 h-4 mr-1" />
                        ) : (
                          <Copy className="w-4 h-4 mr-1" />
                        )}
                        Copy
                      </Button>
                      <Button 
                        size="sm" 
                        className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600"
                        onClick={() => handleBuyCoupon(coupon)}
                        disabled={coupon.status !== 'active'}
                      >
                        <ShoppingCart className="w-4 h-4 mr-1" />
                        Buy
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* My Listings Tab */}
          <TabsContent value="my-listings" className="space-y-6">
            {!user ? (
              <Card className="bg-white/80 backdrop-blur">
                <CardContent className="py-12 text-center">
                  <User className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Sign in to view your listings</h3>
                  <Button onClick={() => setAuthModalOpen(true)}>Sign In</Button>
                </CardContent>
              </Card>
            ) : myCoupons.length === 0 ? (
              <Card className="bg-white/80 backdrop-blur">
                <CardContent className="py-12 text-center">
                  <ClipboardList className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No listings yet</h3>
                  <p className="text-gray-500 mb-4">Start selling your unused coupons!</p>
                  <Button onClick={() => setPostModalOpen(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Post Your First Coupon
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {myCoupons.map((coupon) => (
                  <Card key={coupon.id} className={`bg-white/80 backdrop-blur ${appColors[coupon.app]?.border || 'border-gray-200'} border-2`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{categoryIcons[coupon.category] || '📦'}</span>
                          <Badge variant="secondary" className={appColors[coupon.app]?.bg}>
                            {coupon.app}
                          </Badge>
                        </div>
                        <Badge className={getStatusColor(coupon.status)}>
                          {coupon.status}
                        </Badge>
                      </div>
                      <CardTitle className="text-lg font-bold mt-2">{coupon.code}</CardTitle>
                      <CardDescription className="line-clamp-2">{coupon.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-1 text-gray-600">
                          <Percent className="w-4 h-4" />
                          <span>{coupon.discountType}</span>
                        </div>
                        <div className="text-lg font-bold text-green-600 flex items-center">
                          <IndianRupee className="w-4 h-4" />
                          {coupon.price}
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <Button 
                        variant="destructive" 
                        size="sm" 
                        className="w-full"
                        onClick={() => deleteCoupon(coupon.id)}
                        disabled={coupon.status === 'sold'}
                      >
                        Delete Listing
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Transactions Tab */}
          <TabsContent value="transactions" className="space-y-6">
            {!user ? (
              <Card className="bg-white/80 backdrop-blur">
                <CardContent className="py-12 text-center">
                  <Wallet className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Sign in to view transactions</h3>
                  <Button onClick={() => setAuthModalOpen(true)}>Sign In</Button>
                </CardContent>
              </Card>
            ) : transactions.length === 0 ? (
              <Card className="bg-white/80 backdrop-blur">
                <CardContent className="py-12 text-center">
                  <CreditCard className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions yet</h3>
                  <p className="text-gray-500">Buy or sell coupons to see your transaction history</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {transactions.map((txn) => (
                  <Card key={txn.id} className="bg-white/80 backdrop-blur">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            txn.status === 'paid' ? 'bg-green-100' : txn.status === 'pending' ? 'bg-yellow-100' : 'bg-blue-100'
                          }`}>
                            {txn.status === 'paid' ? (
                              <CheckCircle className="w-5 h-5 text-green-600" />
                            ) : txn.status === 'pending' ? (
                              <Clock className="w-5 h-5 text-yellow-600" />
                            ) : (
                              <Gift className="w-5 h-5 text-blue-600" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">{txn.coupon.code}</p>
                            <p className="text-sm text-gray-500">{txn.coupon.description}</p>
                          </div>
                        </div>
                        <Badge className={getStatusColor(txn.status)}>
                          {txn.status}
                        </Badge>
                      </div>
                      <Separator className="my-3" />
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1 text-gray-600">
                            {user.id === txn.buyerId ? (
                              <>
                                <span>From:</span>
                                <span className="font-medium">{txn.seller.name || txn.seller.email}</span>
                              </>
                            ) : (
                              <>
                                <span>To:</span>
                                <span className="font-medium">{txn.buyer.name || txn.buyer.email}</span>
                              </>
                            )}
                          </div>
                          <div className="flex items-center gap-1 text-gray-600">
                            <Calendar className="w-4 h-4" />
                            <span>{new Date(txn.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-green-600">₹{txn.amount}</span>
                          {txn.status === 'paid' && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => showRedemptionGuide(txn.coupon)}
                            >
                              Redeem
                            </Button>
                          )}
                          {txn.status === 'pending' && user.id === txn.sellerId && (
                            <Button 
                              size="sm" 
                              onClick={() => updateTransactionStatus(txn.id, 'paid')}
                            >
                              Confirm Payment
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Auth Modal */}
      <Dialog open={authModalOpen} onOpenChange={setAuthModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{authMode === 'login' ? 'Welcome Back' : 'Create Account'}</DialogTitle>
            <DialogDescription>
              {authMode === 'login' 
                ? 'Sign in to access your coupons and transactions' 
                : 'Join CouponMarket to buy and sell coupons'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAuth} className="space-y-4">
            {authMode === 'signup' && (
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  placeholder="Your name"
                  value={authForm.name}
                  onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                required
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                required
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              />
            </div>
            <Button type="submit" className="w-full" disabled={authLoading}>
              {authLoading ? 'Please wait...' : authMode === 'login' ? 'Sign In' : 'Create Account'}
            </Button>
          </form>
          <div className="text-center text-sm text-gray-500">
            {authMode === 'login' ? (
              <>
                Don't have an account?{' '}
                <Button variant="link" className="p-0" onClick={() => setAuthMode('signup')}>
                  Sign up
                </Button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <Button variant="link" className="p-0" onClick={() => setAuthMode('login')}>
                  Sign in
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Post Coupon Modal */}
      <Dialog open={postModalOpen} onOpenChange={setPostModalOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Post a New Coupon</DialogTitle>
            <DialogDescription>
              List your unused coupon for others to buy
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePostCoupon} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="code">Coupon Code *</Label>
                <Input
                  id="code"
                  placeholder="e.g., 100OFF"
                  required
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="app">App *</Label>
                <Select value={couponForm.app} onValueChange={(v) => setCouponForm({ ...couponForm, app: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Paytm">Paytm</SelectItem>
                    <SelectItem value="GooglePay">Google Pay</SelectItem>
                    <SelectItem value="Amazon">Amazon</SelectItem>
                    <SelectItem value="PhonePe">PhonePe</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="e.g., ₹100 off on groceries via Paytm"
                required
                value={couponForm.description}
                onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select value={couponForm.category} onValueChange={(v) => setCouponForm({ ...couponForm, category: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="food">🍔 Food</SelectItem>
                    <SelectItem value="electronics">📱 Electronics</SelectItem>
                    <SelectItem value="groceries">🛒 Groceries</SelectItem>
                    <SelectItem value="fashion">👕 Fashion</SelectItem>
                    <SelectItem value="travel">✈️ Travel</SelectItem>
                    <SelectItem value="other">📦 Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="discountType">Discount Type *</Label>
                <Select value={couponForm.discountType} onValueChange={(v) => setCouponForm({ ...couponForm, discountType: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="flat">Flat Discount</SelectItem>
                    <SelectItem value="percentage">Percentage</SelectItem>
                    <SelectItem value="cashback">Cashback</SelectItem>
                    <SelectItem value="free_shipping">Free Shipping</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="discountValue">Discount Value</Label>
                <Input
                  id="discountValue"
                  placeholder="e.g., 100 or 10%"
                  value={couponForm.discountValue}
                  onChange={(e) => setCouponForm({ ...couponForm, discountValue: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expiryDate">Expiry Date</Label>
                <Input
                  id="expiryDate"
                  type="date"
                  value={couponForm.expiryDate}
                  onChange={(e) => setCouponForm({ ...couponForm, expiryDate: e.target.value })}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Selling Price (₹) *</Label>
                <Input
                  id="price"
                  type="number"
                  placeholder="e.g., 5"
                  required
                  min="1"
                  value={couponForm.price}
                  onChange={(e) => setCouponForm({ ...couponForm, price: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="originalPrice">Original Discount Value (₹)</Label>
                <Input
                  id="originalPrice"
                  type="number"
                  placeholder="e.g., 100"
                  value={couponForm.originalPrice}
                  onChange={(e) => setCouponForm({ ...couponForm, originalPrice: e.target.value })}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="image">Coupon Image / QR Code</Label>
              <Input
                id="image"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
              />
              {couponForm.image && (
                <img src={couponForm.image} alt="Preview" className="mt-2 w-full h-32 object-contain rounded-lg bg-gray-50" />
              )}
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setPostModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={postLoading}>
                {postLoading ? 'Posting...' : 'Post Coupon'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Buy Coupon Modal */}
      <Dialog open={buyModalOpen} onOpenChange={setBuyModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Buy Coupon</DialogTitle>
            <DialogDescription>
              Complete your purchase to get the coupon code
            </DialogDescription>
          </DialogHeader>
          {selectedCoupon && (
            <div className="space-y-4">
              <Card className={appColors[selectedCoupon.app]?.bg}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Badge className={appColors[selectedCoupon.app]?.text}>{selectedCoupon.app}</Badge>
                    <span className="text-2xl font-bold text-green-600">₹{selectedCoupon.price}</span>
                  </div>
                  <p className="font-medium">{selectedCoupon.code}</p>
                  <p className="text-sm text-gray-600">{selectedCoupon.description}</p>
                </CardContent>
              </Card>
              
              {paymentQR ? (
                <div className="text-center space-y-4">
                  <p className="text-sm text-gray-500">Scan QR code to pay</p>
                  <img src={paymentQR} alt="Payment QR" className="mx-auto rounded-lg" />
                  <Button 
                    onClick={handleSimulatePayment} 
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-600"
                    disabled={paymentLoading}
                  >
                    {paymentLoading ? 'Processing...' : 'Simulate Payment (Demo)'}
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <Alert>
                    <AlertCircle className="w-4 h-4" />
                    <AlertDescription>
                      Demo mode: Payment simulation available
                    </AlertDescription>
                  </Alert>
                  <Button 
                    onClick={handleProceedToPayment} 
                    className="w-full bg-gradient-to-r from-blue-500 to-purple-600"
                    disabled={paymentLoading}
                  >
                    <CreditCard className="w-4 h-4 mr-2" />
                    {paymentLoading ? 'Processing...' : 'Proceed to Payment'}
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Redemption Guide Modal */}
      <Dialog open={redeemGuideOpen} onOpenChange={setRedeemGuideOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>How to Redeem Your Coupon</DialogTitle>
            <DialogDescription>
              Follow these steps to use your coupon
            </DialogDescription>
          </DialogHeader>
          {redeemCoupon && (
            <div className="space-y-4">
              <Alert className="bg-green-50 border-green-200">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <AlertDescription className="text-green-700">
                  Payment confirmed! Your coupon is ready to use.
                </AlertDescription>
              </Alert>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                  <div className="w-6 h-6 rounded-full bg-blue-500 text-white text-sm flex items-center justify-center shrink-0">1</div>
                  <div>
                    <p className="font-medium">Copy the coupon code</p>
                    <div className="flex items-center gap-2 mt-1">
                      <code className="px-2 py-1 bg-white rounded border font-mono">{redeemCoupon.code}</code>
                      <Button size="sm" variant="outline" onClick={() => copyCode(redeemCoupon.code)}>
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                  <div className="w-6 h-6 rounded-full bg-blue-500 text-white text-sm flex items-center justify-center shrink-0">2</div>
                  <div>
                    <p className="font-medium">Open {redeemCoupon.app}</p>
                    <p className="text-sm text-gray-500">Go to the app where this coupon is valid</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                  <div className="w-6 h-6 rounded-full bg-blue-500 text-white text-sm flex items-center justify-center shrink-0">3</div>
                  <div>
                    <p className="font-medium">Apply the code at checkout</p>
                    <p className="text-sm text-gray-500">Paste the code in the promo/coupon code field</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                  <div className="w-6 h-6 rounded-full bg-green-500 text-white text-sm flex items-center justify-center shrink-0">✓</div>
                  <div>
                    <p className="font-medium">Enjoy your discount!</p>
                    <p className="text-sm text-gray-500">{redeemCoupon.description}</p>
                  </div>
                </div>
              </div>
              
              {redeemCoupon.image && (
                <div>
                  <p className="text-sm font-medium mb-2">Coupon QR Code:</p>
                  <img src={redeemCoupon.image} alt="Coupon QR" className="w-full max-w-[200px] mx-auto rounded-lg" />
                </div>
              )}
              
              <Button 
                className="w-full" 
                onClick={() => {
                  const links: Record<string, string> = {
                    Paytm: 'https://paytm.com',
                    GooglePay: 'https://pay.google.com',
                    Amazon: 'https://amazon.in',
                    PhonePe: 'https://phonepe.com',
                  };
                  window.open(links[redeemCoupon.app] || '#', '_blank');
                }}
              >
                Open {redeemCoupon.app}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Footer */}
      <footer className="border-t bg-white/80 backdrop-blur mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-sm text-gray-500">
          <p>CouponMarket - Demo Platform for Buying & Selling Coupons</p>
          <p className="mt-1">Powered by Razorpay • Built with Next.js</p>
        </div>
      </footer>
    </div>
  );
}
