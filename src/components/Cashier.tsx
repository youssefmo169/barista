import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { 
  Search, 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  CreditCard, 
  Wallet, 
  Banknote,
  Printer,
  Coffee
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Product {
  id: number;
  name: string;
  name_ar: string;
  category_id: number;
  selling_price: number;
  category_name: string;
  category_name_ar: string;
}

interface CartItem extends Product {
  quantity: number;
}

export default function Cashier() {
  const { t, isRTL, language } = useLanguage();
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'wallet'>('cash');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [prodRes, catRes] = await Promise.all([
      fetch('/api/products'),
      fetch('/api/categories')
    ]);
    setProducts(await prodRes.json());
    setCategories(await catRes.json());
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          p.name_ar.includes(search);
    const matchesCategory = selectedCategory ? p.category_id === selectedCategory : true;
    return matchesSearch && matchesCategory;
  });

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(0, item.quantity + delta);
        return newQty === 0 ? null : { ...item, quantity: newQty };
      }
      return item;
    }).filter(Boolean) as CartItem[]);
  };

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.selling_price * item.quantity), 0);
  const total = Math.max(0, subtotal - discount);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    try {
      const response = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user?.id,
          items: cart.map(item => ({
            product_id: item.id,
            quantity: item.quantity,
            price: item.selling_price
          })),
          total_amount: total,
          discount,
          payment_method: paymentMethod
        }),
      });

      if (response.ok) {
        setCart([]);
        setDiscount(0);
        alert(isRTL ? 'تمت عملية البيع بنجاح' : 'Sale completed successfully');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-[#E4E3E0]">
      {/* Menu Section */}
      <div className="flex-1 flex flex-col p-6 overflow-hidden">
        <div className="flex gap-4 mb-6">
          <div className="relative flex-1">
            <Search className={`absolute inset-y-0 ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5`} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('search')}
              className={`w-full ${isRTL ? 'pr-10' : 'pl-10'} py-3 bg-white border border-black/5 rounded-xl outline-none focus:ring-2 focus:ring-black/5`}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-xl whitespace-nowrap transition-colors ${!selectedCategory ? 'bg-black text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
            >
              {isRTL ? 'الكل' : 'All'}
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl whitespace-nowrap transition-colors ${selectedCategory === cat.id ? 'bg-black text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
              >
                {language === 'ar' ? cat.name_ar : cat.name}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 content-start">
          {filteredProducts.map(product => (
            <motion.button
              whileTap={{ scale: 0.95 }}
              key={product.id}
              onClick={() => addToCart(product)}
              className="bg-white p-4 rounded-2xl border border-black/5 shadow-sm hover:shadow-md transition-all text-start flex flex-col h-full"
            >
              <div className="w-full aspect-square bg-gray-100 rounded-xl mb-3 flex items-center justify-center text-gray-400">
                <Coffee size={32} />
              </div>
              <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">
                {language === 'ar' ? product.name_ar : product.name}
              </h3>
              <p className="text-sm text-gray-500 mb-2">
                {language === 'ar' ? product.category_name_ar : product.category_name}
              </p>
              <div className="mt-auto pt-2 border-t border-gray-50 flex justify-between items-center">
                <span className="font-bold text-black">
                  {product.selling_price} {isRTL ? 'ج.م' : 'EGP'}
                </span>
                <Plus size={18} className="text-gray-400" />
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Cart Section */}
      <div className="w-96 bg-white border-l border-black/5 flex flex-col shadow-2xl">
        <div className="p-6 border-bottom border-black/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            <h2 className="font-bold text-lg">{t('items')}</h2>
          </div>
          <span className="bg-black text-white px-2 py-1 rounded-lg text-xs font-bold">
            {cart.reduce((s, i) => s + i.quantity, 0)}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <AnimatePresence>
            {cart.map(item => (
              <motion.div
                layout
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                key={item.id}
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl group"
              >
                <div className="flex-1">
                  <h4 className="font-medium text-sm line-clamp-1">
                    {language === 'ar' ? item.name_ar : item.name}
                  </h4>
                  <p className="text-xs text-gray-500">
                    {item.selling_price} x {item.quantity}
                  </p>
                </div>
                <div className="flex items-center gap-2 bg-white rounded-lg border border-black/5 p-1">
                  <button 
                    onClick={() => updateQuantity(item.id, -1)}
                    className="p-1 hover:bg-gray-100 rounded transition-colors"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                  <button 
                    onClick={() => updateQuantity(item.id, 1)}
                    className="p-1 hover:bg-gray-100 rounded transition-colors"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <button 
                  onClick={() => removeFromCart(item.id)}
                  className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
          {cart.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-2 opacity-50">
              <ShoppingCart size={48} />
              <p>{isRTL ? 'السلة فارغة' : 'Cart is empty'}</p>
            </div>
          )}
        </div>

        <div className="p-6 bg-gray-50 border-t border-black/5 space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-600">
              <span>{isRTL ? 'المجموع الفرعي' : 'Subtotal'}</span>
              <span>{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-sm text-gray-600">
              <span>{t('discount')}</span>
              <input 
                type="number" 
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value))}
                className="w-20 text-end bg-white border border-black/5 rounded px-2 py-1 outline-none"
              />
            </div>
            <div className="flex justify-between font-bold text-xl pt-2 border-t border-black/10">
              <span>{t('total')}</span>
              <span>{total.toFixed(2)} {isRTL ? 'ج.م' : 'EGP'}</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button 
              onClick={() => setPaymentMethod('cash')}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl border transition-all ${paymentMethod === 'cash' ? 'bg-black text-white border-black' : 'bg-white border-black/5 text-gray-600'}`}
            >
              <Banknote size={20} />
              <span className="text-[10px] uppercase font-bold">{t('cash')}</span>
            </button>
            <button 
              onClick={() => setPaymentMethod('card')}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl border transition-all ${paymentMethod === 'card' ? 'bg-black text-white border-black' : 'bg-white border-black/5 text-gray-600'}`}
            >
              <CreditCard size={20} />
              <span className="text-[10px] uppercase font-bold">{t('card')}</span>
            </button>
            <button 
              onClick={() => setPaymentMethod('wallet')}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl border transition-all ${paymentMethod === 'wallet' ? 'bg-black text-white border-black' : 'bg-white border-black/5 text-gray-600'}`}
            >
              <Wallet size={20} />
              <span className="text-[10px] uppercase font-bold">{t('wallet')}</span>
            </button>
          </div>

          <div className="flex gap-2">
            <button className="p-3 bg-white border border-black/5 rounded-xl hover:bg-gray-100 transition-colors">
              <Printer size={24} />
            </button>
            <button 
              disabled={cart.length === 0 || loading}
              onClick={handleCheckout}
              className="flex-1 bg-black text-white py-3 rounded-xl font-bold hover:bg-gray-800 transition-colors disabled:opacity-50"
            >
              {loading ? '...' : t('pay')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
