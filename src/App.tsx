/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, 
  Bell, 
  Phone, 
  Menu, 
  Plus, 
  ChevronRight, 
  Home, 
  ShoppingCart, 
  ClipboardList, 
  User,
  ArrowLeft,
  Settings,
  MapPin,
  CreditCard,
  Gift,
  History,
  Heart,
  Mail,
  HelpCircle,
  Info,
  LogOut,
  Star,
  Trash2,
  Minus,
  LayoutGrid,
  CheckCircle2,
  Clock,
  PackageCheck,
  Truck,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { cn } from './lib/utils';
import { 
  CATEGORIES, 
  PRODUCTS, 
  BRANDS, 
  BANNERS,
  ORDERS
} from './constants';
import { 
  Product, 
  CartItem, 
  Order, 
  OrderStatus 
} from './types';

// --- Components ---

const Badge = ({ children, color = 'blue' }: { children: React.ReactNode; color?: 'blue' | 'red' }) => {
  const bgColor = color === 'red' ? 'bg-theme-red' : 'bg-theme-primary';
  return (
    <div className={cn("absolute top-0 right-0 px-2.5 py-1.5 rounded-bl-[12px] rounded-tr-[16px] text-[10px] font-extrabold text-white shadow-sm z-10", bgColor)}>
      {children}
    </div>
  );
};

interface ProductCardProps {
  key?: string | number;
  product: Product; 
  onAdd: (e: React.MouseEvent, p: Product) => void;
  onClick: (p: Product) => void;
  badgeColor?: 'blue' | 'red';
  className?: string;
}

const ProductCard = ({ 
  product, 
  onAdd, 
  onClick,
  badgeColor = 'blue',
  className
}: ProductCardProps) => {
  return (
    <motion.div 
      whileHover={{ scale: 1.02, y: -4 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      onClick={() => onClick(product)}
      className={cn(
        "bg-white rounded-2xl p-3 shadow-theme border border-slate-100 relative flex-shrink-0 cursor-pointer transition-all duration-300 hover:shadow-xl hover:bg-slate-50/50",
        className || "w-44"
      )}
    >
      <div className="relative aspect-square rounded-xl overflow-hidden mb-3 bg-gray-50">
        <img 
          src={product.image} 
          alt={product.name} 
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover" 
        />
        {product.discountPercent && (
          <Badge color={badgeColor}>{product.discountPercent}% OFF</Badge>
        )}
      </div>
      
      <div className="flex justify-between items-start mb-1">
        <h3 className="font-extrabold text-[#1C1C1E] text-sm line-clamp-1">{product.name}</h3>
        <span className="text-[9px] font-black text-theme-primary uppercase tracking-tighter ml-1">
          {product.brand}
        </span>
      </div>
      
      <p className="text-[10px] text-[#8E8E93] mb-2 line-clamp-1 italic">{product.genericName}</p>
      
      <div className="flex items-center gap-2">
        <span className="text-sm font-black text-[#1C1C1E]">৳{product.discountPrice}</span>
        <span className="text-[10px] text-[#8E8E93] line-through">৳{product.mrp}</span>
      </div>

      <button 
        onClick={(e) => onAdd(e, product)}
        className="absolute bottom-3 right-3 w-8 h-8 rounded-lg bg-theme-primary flex items-center justify-center text-white shadow-lg active:scale-90 transition-transform font-bold"
      >
        <Plus size={18} />
      </button>
    </motion.div>
  );
};

const SectionTitle = ({ title, showViewAll = true }: { title: string; showViewAll?: boolean }) => (
  <div className="flex justify-between items-center px-4 mb-3">
    <h2 className="text-sm font-extrabold text-[#8E8E93] uppercase tracking-widest">{title}</h2>
    {showViewAll && (
      <button className="text-[10px] font-black text-theme-primary uppercase tracking-widest flex items-center gap-0.5">
        See All <ChevronRight size={14} />
      </button>
    )}
  </div>
);

// --- Main App Component ---

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<'home' | 'cart' | 'orders' | 'profile' | 'details' | 'wishlist' | 'orderDetails'>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeTab, setActiveTab] = useState<OrderStatus>('Running');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'bKash' | 'Nagad'>('COD');
  const [aiTip, setAiTip] = useState<string>('Stay hydrated and maintain a balanced diet for better health.');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const ai = useMemo(() => new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! }), []);

  const fetchAiTip = async () => {
    setIsAiLoading(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Give a very short (max 15 words) health or wellness tip for a pharmacy app user. Be concise and bold.",
      });
      if (response.text) setAiTip(response.text.trim());
    } catch (error) {
      console.error("AI Error:", error);
    } finally {
      setIsAiLoading(false);
    }
  };

  useEffect(() => {
    fetchAiTip();

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const suggestions = useMemo(() => {
    if (searchQuery.trim().length < 1) return [];
    const query = searchQuery.toLowerCase();
    
    const categoryMatches = CATEGORIES.filter(c => c.name.toLowerCase().includes(query))
      .map(c => ({ id: `cat-${c.id}`, text: c.name, type: 'category' as const }));
    
    const productMatches = PRODUCTS.filter(p => 
      p.name.toLowerCase().includes(query) || 
      p.brand.toLowerCase().includes(query) || 
      p.genericName.toLowerCase().includes(query)
    ).map(p => ({ id: `prod-${p.id}`, text: p.name, type: 'product' as const, data: p }));

    return [...categoryMatches, ...productMatches].slice(0, 6);
  }, [searchQuery]);

  // Auto-scrolling banner logic (simulated)
  const [bannerIndex, setBannerIndex] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setBannerIndex((prev) => (prev + 1) % BANNERS.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const addToCart = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === productId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const cartTotal = useMemo(() => cart.reduce((sum, item) => sum + (item.discountPrice * item.quantity), 0), [cart]);

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setCurrentScreen('details');
  };

  const renderHomeScreen = () => (
    <div className="pb-24">
      {/* Header (Non-sticky) */}
      <div className="pt-2 pb-1 px-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-theme-primary shadow-sm flex items-center justify-center">
              <Plus size={20} className="text-white" strokeWidth={3} />
            </div>
            <span className="font-extrabold text-xl tracking-tighter text-[#1C1C1E]">Medi<span className="text-theme-primary">Quick</span></span>
          </div>
          <div className="flex items-center gap-2.5">
            <button className="p-2.5 rounded-full bg-white shadow-sm text-[#1C1C1E] active:scale-90 transition-transform">
              <Phone size={18} />
            </button>
            <div className="relative">
              <button className="p-2.5 rounded-full bg-white shadow-sm text-[#1C1C1E] active:scale-90 transition-transform">
                <Bell size={18} />
              </button>
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-theme-red border-2 border-white rounded-full"></span>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Search Bar (Only) */}
      <div className={cn(
        "sticky top-0 z-[60] pb-2 px-4 border-b border-slate-100/50 transition-all duration-300",
        isScrolled ? "bg-white pt-4 shadow-sm" : "bg-white/95 backdrop-blur-md pt-1"
      )}>
        <div className="relative">
          <div className="relative group">
            <input 
              type="text" 
              placeholder="Search medicines..."
              className="w-full h-10 pl-6 pr-12 bg-theme-bg rounded-xl border-none focus:ring-2 focus:ring-theme-primary/20 transition-all placeholder:text-[#8E8E93] font-medium text-[#1C1C1E] shadow-inner text-sm"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
            />
            <div className="absolute right-4 top-0 bottom-0 flex items-center justify-center text-theme-orange cursor-pointer">
              <Search size={20} strokeWidth={3} />
            </div>
          </div>

          {/* Suggestions Dropdown */}
          <AnimatePresence>
            {showSuggestions && suggestions.length > 0 && (
              <>
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-2xl z-[100] overflow-hidden border border-[#F2F2F7]"
                >
                  {suggestions.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        if (item.type === 'product' && item.data) {
                          setSelectedProduct(item.data);
                          setCurrentScreen('details');
                        }
                        setSearchQuery(item.text);
                        setShowSuggestions(false);
                      }}
                      className="w-full flex items-center gap-3 p-4 hover:bg-theme-bg transition-colors text-left group"
                    >
                      <div className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center shadow-sm",
                        item.type === 'category' ? "bg-theme-orange/10 text-theme-orange" : "bg-theme-primary/10 text-theme-primary"
                      )}>
                        {item.type === 'category' ? <LayoutGrid size={16} /> : <Search size={16} />}
                      </div>
                      <div>
                        <p className="font-extrabold text-sm text-[#1C1C1E]">{item.text}</p>
                        <p className="text-[10px] font-black text-[#8E8E93] uppercase tracking-widest">{item.type}</p>
                      </div>
                    </button>
                  ))}
                </motion.div>
                <div 
                  className="fixed inset-0 z-[90]" 
                  onClick={() => setShowSuggestions(false)}
                />
              </>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="pt-6">
        {/* Main Banner Slider */}
        <div className="px-4 mb-8">
        <div className="relative h-44 rounded-3xl overflow-hidden shadow-xl">
          <AnimatePresence mode="wait">
            <motion.img 
              key={bannerIndex}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              src={BANNERS[bannerIndex]} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </AnimatePresence>
          <div className="absolute inset-0 bg-gradient-to-r from-blue-900/60 to-transparent flex flex-col justify-center px-6">
            <h2 className="text-white font-black text-2xl mb-1 leading-tight">Health is Wealth</h2>
            <p className="text-blue-100 text-xs font-medium max-w-[180px] mb-4">Get up to 30% off on premium healthcare products today!</p>
            <button className="w-fit px-4 py-2 bg-white text-blue-600 rounded-lg text-xs font-black shadow-lg hover:shadow-xl active:scale-95 transition-all">SHOP NOW</button>
          </div>
          <div className="absolute bottom-3 right-6 flex gap-1.5">
            {BANNERS.map((_, i) => (
              <div 
                key={i} 
                className={cn("h-1.5 transition-all rounded-full", bannerIndex === i ? "w-6 bg-white" : "w-1.5 bg-white/40")}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="mb-8">
        <SectionTitle title="Quick Categories" showViewAll={true} />
        <div className="flex gap-4 overflow-x-auto px-4 pb-2 no-scrollbar">
          {CATEGORIES.map((cat) => (
            <div key={cat.id} className="flex flex-col items-center gap-2 group flex-shrink-0 cursor-pointer">
              <div className="w-16 h-16 rounded-2xl bg-white shadow-sm border border-gray-100 flex items-center justify-center text-blue-500 group-active:scale-90 transition-all overflow-hidden relative">
                <div className="absolute inset-0 bg-blue-50 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="z-10 bg-blue-500/10 p-2.5 rounded-xl">
                    <Star size={24} />
                </div>
              </div>
              <span className="text-[11px] font-bold text-slate-700">{cat.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Trending Section */}
      <div className="mb-8">
        <SectionTitle title="Trending Now" />
        <div className="flex gap-4 overflow-x-auto px-4 pb-4 no-scrollbar">
          {PRODUCTS.filter(p => p.isTrending).map((product) => (
            <ProductCard key={product.id} product={product} onAdd={addToCart} onClick={handleProductClick} />
          ))}
        </div>
      </div>

      {/* Flash Sale */}
      <div className="mb-8 p-4 bg-red-50 relative overflow-hidden">
         <div className="absolute -top-10 -right-10 w-40 h-40 bg-red-200 rounded-full blur-3xl opacity-20"></div>
         <div className="flex justify-between items-center mb-4 relative z-10">
            <div className="flex items-center gap-2">
                <div className="bg-red-500 text-white p-1.5 rounded-lg shadow-md animate-pulse">
                    <History size={20} />
                </div>
                <h2 className="text-lg font-black text-red-600 tracking-tight uppercase italic">Flash Sale</h2>
            </div>
            <div className="flex gap-2">
                <div className="bg-white px-2 py-1 rounded-md shadow-sm text-xs font-black text-red-600 border border-red-100">12h</div>
                <span className="font-bold text-red-600">:</span>
                <div className="bg-white px-2 py-1 rounded-md shadow-sm text-xs font-black text-red-600 border border-red-100">45m</div>
            </div>
         </div>
         <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar relative z-10">
          {PRODUCTS.filter(p => p.isFlashSale).map((product) => (
            <ProductCard key={product.id} product={product} onAdd={addToCart} onClick={handleProductClick} badgeColor="red" />
          ))}
        </div>
      </div>

      {/* Brand List */}
      <div className="mb-8">
        <SectionTitle title="Top Brands" />
        <div className="flex gap-4 overflow-x-auto px-4 pb-4 no-scrollbar">
          {BRANDS.map((brand) => (
            <div key={brand.id} className="flex flex-col items-center gap-2 flex-shrink-0">
               <div className="w-20 h-20 rounded-full bg-white shadow-md border-2 border-blue-50 flex items-center justify-center p-3 overflow-hidden">
                  <img src={brand.logo} alt={brand.name} className="w-full h-full object-contain filter grayscale hover:grayscale-0 transition-all" referrerPolicy="no-referrer" />
               </div>
               <span className="text-[10px] font-bold text-slate-500 text-center uppercase tracking-widest">{brand.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Repeated Sections Flow: Banner -> 3 Products loop x2 */}
      {[...Array(2)].map((_, i) => (
        <React.Fragment key={i}>
            <div className="px-4 mb-8">
                <div className="h-32 rounded-2xl overflow-hidden shadow-lg relative group">
                    <img src={BANNERS[i % BANNERS.length]} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <span className="text-white font-black text-xl italic tracking-widest bg-black/40 px-6 py-2 border border-white/30 backdrop-blur-sm">PROMO {i+1}</span>
                    </div>
                </div>
            </div>
            <div className="mb-8">
                <SectionTitle title={`Hot Deals ${i + 1}`} showViewAll={false} />
                <div className="flex gap-4 overflow-x-auto px-4 pb-4 no-scrollbar">
                    {PRODUCTS.slice(0, 3).map((product) => (
                        <ProductCard key={`${product.id}-${i}`} product={product} onAdd={addToCart} onClick={handleProductClick} />
                    ))}
                </div>
            </div>
        </React.Fragment>
      ))}

      {/* AI Suggested Section */}
      <div className="mb-8 bg-gradient-to-br from-[#0F172A] to-[#1E293B] py-8 rounded-[2.5rem] mx-4 shadow-2xl relative overflow-hidden border border-blue-500/20">
        <div className="absolute top-0 right-0 w-48 h-48 bg-theme-primary/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl"></div>
        
        <div className="px-6 flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="bg-theme-primary p-2.5 rounded-xl shadow-lg shadow-theme-primary/30 rotate-6 flex items-center justify-center">
              <Zap size={20} className="text-white fill-current" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white italic tracking-tighter flex items-center gap-2">
                AI Suggested
                <span className="inline-block px-2 py-0.5 bg-theme-primary/20 text-theme-primary text-[8px] rounded-md border border-theme-primary/30 not-italic uppercase tracking-widest">v2.0</span>
              </h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] line-clamp-1">
                {isAiLoading ? "Analyzing your health profile..." : aiTip}
              </p>
            </div>
          </div>
          <button 
            onClick={fetchAiTip}
            className="text-[10px] font-black text-theme-primary uppercase tracking-widest bg-white/5 hover:bg-white/10 px-4 py-2 rounded-full border border-white/10 backdrop-blur-md transition-all active:scale-95"
          >
            Refresh
          </button>
        </div>
        <div className="flex gap-4 overflow-x-auto px-6 pb-4 no-scrollbar relative z-10">
          {PRODUCTS.slice(3, 6).map((product) => (
            <ProductCard 
              key={`ai-v2-${product.id}`} 
              product={product} 
              onAdd={addToCart} 
              onClick={handleProductClick} 
              className="w-48 bg-white/5 border-white/10 text-white"
            />
          ))}
        </div>
      </div>

      {/* New Arrivals Section */}
      <div className="mb-8">
        <SectionTitle title="New Arrivals" showViewAll={true} />
        <div className="flex gap-4 overflow-x-auto px-4 pb-4 no-scrollbar">
          {PRODUCTS.filter(p => p.isNew).map((product) => (
            <ProductCard 
              key={`new-${product.id}`} 
              product={product} 
              onAdd={addToCart} 
              onClick={handleProductClick} 
            />
          ))}
        </div>
      </div>

      {/* Additional Sections */}
      <div className="mb-8 px-4">
          <SectionTitle title="Best Selling" />
          <div className="grid grid-cols-2 gap-4">
              {PRODUCTS.slice(0, 4).map(product => (
                  <ProductCard 
                    key={`best-${product.id}`} 
                    product={product} 
                    onAdd={addToCart} 
                    onClick={handleProductClick} 
                    className="w-full"
                  />
              ))}
          </div>
      </div>
      </div>
    </div>
  );

  const renderProductDetails = () => (
    <div className="pb-24 pt-4 bg-white relative">
      <div className="px-4 flex items-center justify-between mb-4 sticky top-0 bg-white/80 backdrop-blur-md z-30 py-2">
        <button 
            onClick={() => setCurrentScreen('home')}
            className="p-2.5 rounded-2xl bg-slate-50 text-slate-600 active:scale-90 transition-transform"
        >
          <ArrowLeft size={24} />
        </button>
        <span className="font-bold text-slate-800">Product Details</span>
        <button className="p-2.5 rounded-2xl bg-slate-50 text-slate-600">
          <Heart size={24} className="text-slate-400" />
        </button>
      </div>

      <div className="px-4 mb-8">
        <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="aspect-square rounded-[2rem] overflow-hidden shadow-2xl relative"
        >
          <img src={selectedProduct?.image} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          {selectedProduct?.discountPercent && (
              <div className="absolute top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-2xl font-black shadow-lg">
                  {selectedProduct.discountPercent}% OFF
              </div>
          )}
        </motion.div>
      </div>

      <div className="px-6">
        <div className="flex justify-between items-start mb-2">
          <h1 className="text-2xl font-black text-slate-900 leading-tight">{selectedProduct?.name}</h1>
          <div className="text-right">
              <div className="text-2xl font-black text-blue-600">৳{selectedProduct?.discountPrice}</div>
              <div className="text-sm text-slate-400 line-through">৳{selectedProduct?.mrp}</div>
          </div>
        </div>
        
        <p className="text-blue-600 font-bold bg-blue-50 px-3 py-1 rounded-lg text-xs w-fit mb-2">
          {selectedProduct?.brand}
        </p>

        <p className="text-[#8E8E93] text-[10px] font-black uppercase tracking-widest mb-6 px-1">
          {selectedProduct?.genericName}
        </p>

        {/* Similar Products (Horizontal Slider) */}
        <div className="mb-8 -mx-6">
          <div className="px-6 mb-4">
              <h3 className="text-black text-[10px] uppercase tracking-[0.2em] font-black text-[#8E8E93]">Similar Products</h3>
          </div>
          <div className="flex gap-4 overflow-x-auto px-6 pb-2 no-scrollbar">
            {PRODUCTS.filter(p => p.category === selectedProduct?.category && p.id !== selectedProduct?.id).map((product) => (
              <ProductCard key={product.id} product={product} onAdd={addToCart} onClick={handleProductClick} />
            ))}
          </div>
        </div>

        <div className="mb-8 overflow-hidden rounded-[2rem] bg-slate-50 border border-slate-100 p-6 shadow-inner">
            <h3 className="section-title text-black text-[10px] uppercase tracking-[0.3em] font-black mb-3 text-slate-400">Description</h3>
            <p className="text-slate-600 text-sm leading-relaxed font-medium">{selectedProduct?.description}</p>
        </div>

        <div className="mb-8 bg-blue-50/50 p-6 rounded-[2rem] border border-blue-100/50">
            <h3 className="text-blue-900 text-[10px] uppercase tracking-widest font-black mb-3 flex items-center gap-2 opacity-60">
                <Info size={14} /> Dosage Info
            </h3>
            <p className="text-blue-800/70 text-sm leading-relaxed font-semibold italic">{selectedProduct?.dosage}</p>
        </div>

        {/* Other Brands same generic */}
        <div className="mb-8 p-2">
            <h3 className="text-slate-800 text-[10px] uppercase tracking-widest font-black mb-4 px-2">Other Brands ({selectedProduct?.genericName})</h3>
            <div className="space-y-3">
                {BRANDS.slice(0, 3).map(brand => (
                    <div key={brand.id} className="flex items-center justify-between bg-white p-4 rounded-2xl shadow-theme border border-[#F2F2F7]">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-[#F2F2F7] p-1.5 overflow-hidden">
                              <img src={brand.logo} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                            </div>
                            <div>
                                <span className="font-extrabold text-[#1C1C1E] text-sm">{brand.name} Pharmacy</span>
                                <p className="text-[10px] font-black text-theme-primary uppercase tracking-tighter">Available Now</p>
                            </div>
                        </div>
                        <ChevronRight className="text-[#8E8E93]" size={18} />
                    </div>
                ))}
            </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-xl border-t border-slate-100 z-50">
          <button 
            onClick={(e) => selectedProduct && addToCart(e, selectedProduct)}
            className="w-full h-16 bg-blue-600 rounded-2xl text-white font-black text-lg shadow-xl shadow-blue-500/30 active:scale-95 transition-all flex items-center justify-center gap-3"
          >
            <ShoppingCart size={22} /> ADD TO CART
          </button>
      </div>
    </div>
  );

  const renderCartScreen = () => (
    <div className="pb-24 pt-4 px-4 min-h-screen">
      <h1 className="text-2xl font-extrabold text-[#1C1C1E] mb-6 flex items-center gap-3">
          Basket
      </h1>
      
      {cart.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl shadow-theme">
          <div className="w-20 h-20 bg-theme-bg rounded-full flex items-center justify-center text-[#8E8E93] mb-4">
            <ShoppingCart size={32} />
          </div>
          <p className="text-[#8E8E93] font-extrabold mb-4 uppercase tracking-[0.2em] text-[10px]">Your basket is empty</p>
          <button 
            onClick={() => setCurrentScreen('home')}
            className="bg-theme-primary text-white px-8 py-3 rounded-2xl font-black shadow-lg shadow-theme active:scale-95 transition-all"
          >
            GO SHOPPING
          </button>
        </div>
      ) : (
        <div className="space-y-4 mb-32">
          {cart.map((item) => (
            <motion.div 
               layout
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.8 }}
               key={item.id} 
               className="bg-white rounded-3xl p-4 shadow-theme flex items-center gap-4 relative"
            >
              <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-50 flex-shrink-0">
                <img src={item.image} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div className="flex-1">
                <h3 className="font-extrabold text-[#1C1C1E] text-sm">{item.name}</h3>
                <p className="text-[10px] font-black text-theme-primary mb-2 uppercase tracking-tight">{item.brand}</p>
                <div className="flex items-center justify-between">
                  <span className="font-black text-[#1C1C1E]">৳{item.discountPrice * item.quantity}</span>
                  <div className="flex items-center gap-3 bg-theme-bg p-1.5 rounded-xl">
                    <button 
                        onClick={() => updateQuantity(item.id, -1)}
                        className="w-7 h-7 rounded-lg bg-white flex items-center justify-center text-slate-500 shadow-sm border border-slate-100"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="text-xs font-black text-[#1C1C1E] min-w-[20px] text-center">{item.quantity}</span>
                    <button 
                        onClick={() => updateQuantity(item.id, 1)}
                        className="w-7 h-7 rounded-lg bg-theme-primary flex items-center justify-center text-white shadow-md"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => removeFromCart(item.id)}
                className="absolute top-2 right-2 p-1 text-[#8E8E93] hover:text-theme-red transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </motion.div>
          ))}
        </div>
      )}

      {cart.length > 0 && (
        <div className="fixed bottom-24 left-4 right-4 bg-white p-6 rounded-3xl shadow-2xl z-40 border border-slate-100">
          <div className="mb-6">
            <h3 className="text-[10px] font-black text-[#8E8E93] uppercase tracking-widest mb-3 px-1">Select Payment</h3>
            <div className="flex gap-2">
              {[
                { id: 'COD', label: 'Cash on Delivery', icon: Truck },
                { id: 'bKash', label: 'bKash', icon: CreditCard },
                { id: 'Nagad', label: 'Nagad', icon: CreditCard },
              ].map((method) => (
                <button
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id as any)}
                  className={cn(
                    "flex-1 py-3 px-2 rounded-xl flex flex-col items-center gap-1 transition-all border",
                    paymentMethod === method.id 
                      ? "bg-theme-primary/5 border-theme-primary text-theme-primary" 
                      : "bg-theme-bg border-transparent text-slate-500"
                  )}
                >
                  <method.icon size={16} />
                  <span className="text-[9px] font-black uppercase text-center leading-none">{method.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-between items-center mb-6">
            <span className="text-[#8E8E93] font-extrabold uppercase tracking-widest text-[10px]">Total Amount</span>
            <span className="text-2xl font-black text-[#1C1C1E]">৳{cartTotal}</span>
          </div>
          <button className="w-full h-14 bg-theme-primary rounded-2xl text-white font-black text-lg shadow-xl shadow-theme active:scale-95 transition-all">
            {paymentMethod === 'COD' ? "CONFIRM ORDER (COD)" : "PAY & CHECKOUT"}
          </button>
        </div>
      )}
    </div>
  );

  const renderOrderScreen = () => (
    <div className="pb-24 pt-4 px-4 min-h-screen">
      <h1 className="text-2xl font-black text-slate-900 mb-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
            <ClipboardList size={22} />
          </div>
          My Orders
      </h1>
      
      <div className="flex bg-[#F2F2F7] p-1 rounded-2xl mb-6 shadow-inner">
        {(['Running', 'Delivered', 'Cancelled'] as OrderStatus[]).map((tab) => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "flex-1 py-3 rounded-xl text-xs font-black transition-all uppercase tracking-widest",
              activeTab === tab ? "bg-theme-primary text-white shadow-md scale-[1.02]" : "text-[#8E8E93]"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {ORDERS.filter(o => o.status === activeTab).map((order) => (
          <div key={order.id} className="bg-white rounded-3xl p-6 shadow-theme border border-transparent">
            <div className="flex justify-between items-start mb-4 pb-4 border-b border-[#F2F2F7] border-dashed">
              <div>
                <p className="text-[10px] font-black text-[#8E8E93] uppercase tracking-widest mb-1">Order ID</p>
                <h3 className="font-extrabold text-[#1C1C1E]">#{order.id}</h3>
              </div>
              <div className={cn(
                  "px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider",
                  order.status === 'Running' ? "bg-theme-orange text-white" :
                  order.status === 'Delivered' ? "bg-theme-primary text-white" :
                  "bg-theme-red text-white"
              )}>
                {order.status}
              </div>
            </div>
            
            <div className="flex items-center gap-4 mb-4">
                <div className="flex -space-x-4">
                    {order.items.slice(0, 2).map((item, idx) => (
                      <img key={idx} src={item.image} className="w-10 h-10 rounded-full border-2 border-white shadow-sm" referrerPolicy="no-referrer" />
                    ))}
                    {order.items.length > 2 && (
                      <div className="w-10 h-10 rounded-full bg-[#F2F2F7] border-2 border-white flex items-center justify-center text-[10px] font-black text-[#8E8E93]">
                        +{order.items.length - 2}
                      </div>
                    )}
                </div>
                <div className="flex-1">
                    <p className="text-xs font-black text-[#1C1C1E]">{order.items[0].name}{order.items.length > 1 ? ` & ${order.items.length - 1} more` : ''}</p>
                    <p className="text-[10px] text-[#8E8E93]">Placed on {order.date}</p>
                </div>
                <div className="text-right">
                    <p className="font-black text-theme-primary">৳{order.total}</p>
                </div>
            </div>

            <div className="flex gap-3">
                <button 
                  onClick={() => {
                    setSelectedOrder(order);
                    setCurrentScreen('orderDetails' as any);
                  }}
                  className="flex-1 py-3 bg-[#F2F2F7] text-[#1C1C1E] rounded-xl text-[10px] font-black uppercase tracking-widest active:scale-95 transition-all"
                >
                  Details
                </button>
                <button className="flex-1 py-3 bg-theme-primary text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-theme active:scale-95 transition-all">Re-order</button>
            </div>
          </div>
        ))}

        {ORDERS.filter(o => o.status === activeTab).length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl shadow-sm opacity-60">
            <ClipboardList size={48} className="text-slate-200 mb-4" />
            <p className="text-[10px] font-black text-[#8E8E93] uppercase tracking-widest">No {activeTab.toLowerCase()} orders</p>
          </div>
        )}
      </div>
    </div>
  );

  const renderOrderDetailsScreen = () => {
    if (!selectedOrder) return null;
    
    return (
      <div className="pb-24 pt-4 px-4 min-h-screen">
        <div className="flex items-center gap-4 mb-8">
          <button 
            onClick={() => setCurrentScreen('orders')}
            className="p-3 bg-white rounded-2xl shadow-theme text-[#1C1C1E]"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-extrabold text-[#1C1C1E]">Order Tracking</h1>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-theme mb-6">
          <div className="flex justify-between items-center mb-6">
             <div>
                <p className="text-[10px] font-black text-[#8E8E93] uppercase tracking-widest mb-1">Status</p>
                <div className={cn(
                  "inline-flex px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider",
                  selectedOrder.status === 'Running' ? "bg-theme-orange text-white" :
                  selectedOrder.status === 'Delivered' ? "bg-theme-primary text-white" :
                  "bg-theme-red text-white"
                )}>
                  {selectedOrder.status}
                </div>
             </div>
             <div className="text-right">
                <p className="text-[10px] font-black text-[#8E8E93] uppercase tracking-widest mb-1">Total Pay</p>
                <p className="text-xl font-black text-[#1C1C1E]">৳{selectedOrder.total}</p>
             </div>
          </div>

          <div className="space-y-8 relative before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-100 before:z-0">
             {selectedOrder.statusHistory.map((step, idx) => {
               let StatusIcon = PackageCheck;
               if (step.status.includes('Placed')) StatusIcon = ClipboardList;
               if (step.status.includes('Processing')) StatusIcon = Clock;
               if (step.status.includes('Shipped')) StatusIcon = Truck;
               if (step.status.includes('Delivery')) StatusIcon = Truck;
               if (step.status.includes('Delivered')) StatusIcon = CheckCircle2;
               if (step.status.includes('Cancelled')) StatusIcon = Trash2;

               return (
                 <div key={idx} className="flex gap-6 relative z-10">
                   <div className={cn(
                     "w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all duration-500",
                     step.isCompleted ? "bg-theme-primary border-theme-primary text-white shadow-lg" : "bg-white border-slate-200 text-slate-300"
                   )}>
                     {step.isCompleted ? <CheckCircle2 size={12} strokeWidth={3} /> : <div className="w-2 h-2 rounded-full bg-slate-200" />}
                   </div>
                   <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <h4 className={cn("text-xs font-black uppercase tracking-widest", step.isCompleted ? "text-[#1C1C1E]" : "text-[#8E8E93]")}>
                          {step.status}
                        </h4>
                        <span className="text-[10px] font-bold text-[#8E8E93]">{step.time}</span>
                      </div>
                      {step.isCurrent && (
                        <p className="text-[9px] text-theme-primary font-black mt-1 uppercase italic tracking-tighter">Your order is currently at this stage</p>
                      )}
                   </div>
                 </div>
               );
             })}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-theme">
          <h3 className="text-[10px] font-black text-[#8E8E93] uppercase tracking-[0.2em] mb-4">Items Summary</h3>
          <div className="space-y-4">
            {selectedOrder.items.map((item, idx) => (
              <div key={idx} className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#F2F2F7] rounded-xl overflow-hidden flex-shrink-0">
                  <img src={item.image} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-extrabold text-[#1C1C1E]">{item.name}</p>
                  <p className="text-[10px] text-[#8E8E93]">{item.brand} • x{item.quantity}</p>
                </div>
                <p className="text-xs font-black text-[#1C1C1E]">৳{item.discountPrice * item.quantity}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-6 border-t border-[#F2F2F7] border-dashed flex justify-between items-center">
             <span className="text-xs font-extrabold text-[#1C1C1E]">Total Item Price</span>
             <span className="text-sm font-black text-[#1C1C1E]">৳{selectedOrder.total - 50}</span>
          </div>
          <div className="mt-2 flex justify-between items-center">
             <span className="text-xs font-extrabold text-[#1C1C1E]">Delivery Fee</span>
             <span className="text-sm font-black text-[#1C1C1E]">৳50</span>
          </div>
          <div className="mt-4 pt-4 border-t border-[#F2F2F7] flex justify-between items-center">
             <span className="text-sm font-black text-theme-primary uppercase">Grand Total</span>
             <span className="text-xl font-black text-theme-primary">৳{selectedOrder.total}</span>
          </div>
        </div>
      </div>
    );
  };

  const renderWishlistScreen = () => (
    <div className="pb-24 pt-4 px-4 min-h-screen">
      <h1 className="text-2xl font-extrabold text-[#1C1C1E] mb-6 flex items-center gap-3">
          Wishlist
      </h1>
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl shadow-theme">
        <div className="w-20 h-20 bg-theme-bg rounded-full flex items-center justify-center text-[#8E8E93] mb-4">
          <Heart size={32} />
        </div>
        <p className="text-[#8E8E93] font-extrabold mb-4 uppercase tracking-[0.2em] text-[10px]">Your wishlist is empty</p>
        <button 
          onClick={() => setCurrentScreen('home')}
          className="bg-theme-primary text-white px-8 py-3 rounded-2xl font-black shadow-lg shadow-theme active:scale-95 transition-all"
        >
          EXPLORE PRODUCTS
        </button>
      </div>
    </div>
  );

  const renderProfileScreen = () => (
    <div className="pb-24 pt-4 px-4 min-h-screen">
      <div className="bg-gradient-to-br from-blue-700 to-blue-900 rounded-[3rem] p-8 mb-8 text-white relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
        <div className="flex items-center gap-5 relative z-10">
          <div className="w-20 h-20 rounded-[2rem] bg-white p-1.5 shadow-2xl">
            <img 
               src="https://picsum.photos/seed/user123/200/200" 
               className="w-full h-full object-cover rounded-[1.5rem]" 
               referrerPolicy="no-referrer" 
            />
          </div>
          <div>
            <h2 className="text-2xl font-black italic tracking-tight">John Wick</h2>
            <p className="text-blue-100/70 font-bold text-sm tracking-widest">+880 1712-345678</p>
            <div className="mt-2 inline-flex items-center gap-1.5 bg-blue-400/30 px-3 py-1 rounded-full backdrop-blur-md border border-white/20">
                <div className="w-2 h-2 rounded-full bg-green-400"></div>
                <span className="text-[10px] font-black uppercase tracking-widest">LOYALTY MEMBER</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Purchase</p>
              <p className="text-xl font-black text-blue-600">৳24,500</p>
          </div>
          <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Coupon Saved</p>
              <p className="text-xl font-black text-orange-500">৳1,250</p>
          </div>
      </div>

      {/* General Options */}
      <h3 className="px-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4">General Settings</h3>
      <div className="bg-white rounded-[2rem] shadow-theme border border-transparent overflow-hidden mb-8">
        {[
          { icon: MapPin, label: 'Manage Address', color: 'text-theme-primary' },
          { icon: ClipboardList, label: 'Track My Orders', color: 'text-theme-orange' },
          { icon: Gift, label: 'My Coupons', color: 'text-theme-red' },
          { icon: Bell, label: 'Notifications', color: 'text-purple-500' },
          { icon: Settings, label: 'App Settings', color: 'text-[#8E8E93]' },
        ].map((item, i) => (
          <div key={i} className={cn("flex items-center justify-between p-5 active:bg-[#F2F2F7] transition-colors cursor-pointer", i !== 4 && "border-b border-[#F2F2F7]")}>
            <div className="flex items-center gap-4">
               <div className={cn("w-10 h-10 rounded-xl bg-[#F2F2F7] flex items-center justify-center", item.color)}>
                  <item.icon size={20} />
               </div>
               <span className="font-extrabold text-[#1C1C1E] text-sm tracking-tight">{item.label}</span>
            </div>
            <ChevronRight className="text-[#8E8E93]" size={18} />
          </div>
        ))}
      </div>

      {/* Payment Methods */}
      <h3 className="px-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4">Saved Payments</h3>
      <div className="flex gap-4 overflow-x-auto pb-4 mb-8 no-scrollbar">
          {['bKash', 'Nagad', 'Rocket', 'Bank'].map(gate => (
              <div key={gate} className="flex-shrink-0 bg-white px-6 py-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center gap-2 min-w-[100px]">
                  <div className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center">
                    <CreditCard size={20} className="text-slate-400" />
                  </div>
                  <span className="text-xs font-black text-slate-600">{gate}</span>
              </div>
          ))}
      </div>

      {/* Others */}
      <h3 className="px-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4">Activity & Others</h3>
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden mb-8">
        {[
          { icon: History, label: 'Transaction History', color: 'text-blue-500' },
          { icon: Heart, label: 'My Wishlist', color: 'text-pink-500' },
          { icon: Mail, label: 'Support Inbox', color: 'text-green-500' },
          { icon: Info, label: 'About PharmaGo', color: 'text-slate-400' },
        ].map((item, i) => (
          <div key={i} className={cn("flex items-center justify-between p-5 active:bg-slate-50 transition-colors cursor-pointer", i !== 3 && "border-b border-slate-50")}>
            <div className="flex items-center gap-4">
               <div className={cn("w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center", item.color)}>
                  <item.icon size={20} />
               </div>
               <span className="font-bold text-slate-700 text-sm tracking-tight">{item.label}</span>
            </div>
            <ChevronRight className="text-slate-300" size={18} />
          </div>
        ))}
      </div>

      <button className="w-full h-16 bg-red-50 text-red-600 rounded-2xl font-black border border-red-100 flex items-center justify-center gap-3 active:scale-95 transition-all mb-4">
        <LogOut size={20} /> LOGOUT ACCOUNT
      </button>
      <p className="text-center text-[10px] text-slate-300 font-bold uppercase tracking-widest mb-10">Version 2.0.4-Build-Stable</p>
    </div>
  );

  return (
    <div className="max-w-md mx-auto bg-slate-50 min-h-screen relative shadow-2xl font-sans">
      <AnimatePresence mode="wait">
        <motion.div
           key={currentScreen + (selectedProduct?.id || '')}
           initial={{ opacity: 0, x: 20 }}
           animate={{ opacity: 1, x: 0 }}
           exit={{ opacity: 0, x: -20 }}
           transition={{ duration: 0.2 }}
           className="min-h-screen"
        >
          {currentScreen === 'home' && renderHomeScreen()}
          {currentScreen === 'cart' && renderCartScreen()}
          {currentScreen === 'orders' && renderOrderScreen()}
          {currentScreen === 'wishlist' && renderWishlistScreen()}
          {currentScreen === 'profile' && renderProfileScreen()}
          {currentScreen === 'details' && renderProductDetails()}
          {currentScreen === 'orderDetails' as any && renderOrderDetailsScreen()}
        </motion.div>
      </AnimatePresence>

      {/* Bottom Navigation */}
      {!['details', 'orderDetails'].includes(currentScreen as any) && (
        <div className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-[#EEE] flex items-center justify-around px-2 z-[100] max-w-md mx-auto">
          {[
            { id: 'home', icon: Home, label: 'Home' },
            { id: 'orders', icon: ClipboardList, label: 'Orders' },
            { id: 'cart', icon: ShoppingCart, label: 'Basket' },
            { id: 'wishlist', icon: Heart, label: 'Wishlist' },
            { id: 'profile', icon: User, label: 'Profile' },
          ].map((nav) => (
            <button 
              key={nav.id}
              onClick={() => setCurrentScreen(nav.id as any)}
              className={cn(
                "relative flex flex-col items-center justify-center gap-0.5 transition-all w-16 h-14",
                currentScreen === nav.id ? "text-theme-primary" : "text-[#8E8E93]"
              )}
            >
              {nav.id === 'cart' ? (
                <div className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center transition-all bg-theme-primary text-white border-[4px] border-[#E5E7EB] shadow-xl -mt-8",
                  currentScreen === 'cart' ? "scale-110" : "scale-100"
                )}>
                  <ShoppingCart size={20} strokeWidth={2.5} />
                  {cart.length > 0 && (
                      <span className="absolute top-0 right-0 w-4 h-4 bg-theme-orange text-white text-[8px] font-black rounded-full flex items-center justify-center border-2 border-white">
                        {cart.length}
                      </span>
                  )}
                </div>
              ) : (
                <>
                  <nav.icon size={18} className="transition-all" />
                  <span className="text-[9px] font-bold uppercase tracking-tighter">{nav.label}</span>
                </>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
