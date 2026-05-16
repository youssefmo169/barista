import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Plus, Trash2, Edit2, Coffee, Save, X } from 'lucide-react';

export default function MenuManagement() {
  const { t, isRTL, language } = useLanguage();
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [ingredients, setIngredients] = useState<any[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [productToDelete, setProductToDelete] = useState<any>(null);
  const [newProduct, setNewProduct] = useState({
    name: '',
    name_ar: '',
    category_id: '',
    cost_price: 0,
    selling_price: 0,
    ingredients: [] as { ingredient_id: number; quantity: number }[]
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [prodRes, catRes, ingRes] = await Promise.all([
      fetch('/api/products'),
      fetch('/api/categories'),
      fetch('/api/ingredients')
    ]);
    setProducts(await prodRes.json());
    setCategories(await catRes.json());
    setIngredients(await ingRes.json());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
    const method = editingProduct ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProduct)
    });

    if (res.ok) {
      setShowAddModal(false);
      setEditingProduct(null);
      fetchData();
      resetForm();
    }
  };

  const resetForm = () => {
    setNewProduct({ name: '', name_ar: '', category_id: '', cost_price: 0, selling_price: 0, ingredients: [] });
  };

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    setNewProduct({
      name: product.name,
      name_ar: product.name_ar,
      category_id: product.category_id.toString(),
      cost_price: product.cost_price,
      selling_price: product.selling_price,
      ingredients: product.ingredients.map((i: any) => ({
        ingredient_id: i.ingredient_id,
        quantity: i.quantity
      }))
    });
    setShowAddModal(true);
  };

  const handleDelete = async () => {
    if (!productToDelete) return;
    const res = await fetch(`/api/products/${productToDelete.id}`, {
      method: 'DELETE'
    });
    if (res.ok) {
      setProductToDelete(null);
      fetchData();
    }
  };

  const addIngredientToProduct = () => {
    setNewProduct({
      ...newProduct,
      ingredients: [...newProduct.ingredients, { ingredient_id: ingredients[0]?.id, quantity: 0 }]
    });
  };

  return (
    <div className="p-8 bg-[#E4E3E0] min-h-[calc(100vh-64px)]">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{t('menu')}</h1>
            <p className="text-gray-500">{isRTL ? 'إدارة المنتجات والأسعار' : 'Manage products and pricing'}</p>
          </div>
          <button 
            onClick={() => {
              setEditingProduct(null);
              resetForm();
              setShowAddModal(true);
            }}
            className="bg-black text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-gray-800 transition-all"
          >
            <Plus size={20} />
            {isRTL ? 'إضافة منتج' : 'Add Product'}
          </button>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-black/5 overflow-hidden">
          <table className="w-full text-start">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="px-8 py-4 font-bold">{isRTL ? 'المنتج' : 'Product'}</th>
                <th className="px-8 py-4 font-bold">{t('category')}</th>
                <th className="px-8 py-4 font-bold">{t('costPrice')}</th>
                <th className="px-8 py-4 font-bold">{t('sellingPrice')}</th>
                <th className="px-8 py-4 font-bold">{isRTL ? 'الربح' : 'Profit'}</th>
                <th className="px-8 py-4 font-bold">{isRTL ? 'إجراءات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-8 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
                        <Coffee size={20} />
                      </div>
                      <span className="font-bold">{language === 'ar' ? product.name_ar : product.name}</span>
                    </div>
                  </td>
                  <td className="px-8 py-4 text-gray-500">
                    {language === 'ar' ? product.category_name_ar : product.category_name}
                  </td>
                  <td className="px-8 py-4 font-medium">{product.cost_price.toFixed(2)}</td>
                  <td className="px-8 py-4 font-bold">{product.selling_price.toFixed(2)}</td>
                  <td className="px-8 py-4">
                    <span className="text-emerald-600 font-bold">
                      {(product.selling_price - product.cost_price).toFixed(2)}
                    </span>
                  </td>
                  <td className="px-8 py-4">
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleEdit(product)}
                        className="p-2 text-gray-400 hover:text-black transition-colors"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => setProductToDelete(product)}
                        className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-8 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">
                {editingProduct 
                  ? (isRTL ? 'تعديل منتج' : 'Edit Product')
                  : (isRTL ? 'إضافة منتج جديد' : 'Add New Product')}
              </h2>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-black">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">{isRTL ? 'الاسم (EN)' : 'Name (EN)'}</label>
                  <input 
                    required
                    value={newProduct.name}
                    onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                    className="w-full p-3 bg-gray-50 border border-black/5 rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{isRTL ? 'الاسم (AR)' : 'Name (AR)'}</label>
                  <input 
                    required
                    value={newProduct.name_ar}
                    onChange={e => setNewProduct({...newProduct, name_ar: e.target.value})}
                    className="w-full p-3 bg-gray-50 border border-black/5 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">{t('category')}</label>
                  <select 
                    required
                    value={newProduct.category_id}
                    onChange={e => setNewProduct({...newProduct, category_id: e.target.value})}
                    className="w-full p-3 bg-gray-50 border border-black/5 rounded-xl outline-none"
                  >
                    <option value="">{isRTL ? 'اختر فئة' : 'Select Category'}</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>
                        {language === 'ar' ? cat.name_ar : cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{t('costPrice')}</label>
                  <input 
                    type="number"
                    step="0.01"
                    required
                    value={newProduct.cost_price}
                    onChange={e => setNewProduct({...newProduct, cost_price: Number(e.target.value)})}
                    className="w-full p-3 bg-gray-50 border border-black/5 rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{t('sellingPrice')}</label>
                  <input 
                    type="number"
                    step="0.01"
                    required
                    value={newProduct.selling_price}
                    onChange={e => setNewProduct({...newProduct, selling_price: Number(e.target.value)})}
                    className="w-full p-3 bg-gray-50 border border-black/5 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium">{t('ingredients')}</label>
                  <button 
                    type="button"
                    onClick={addIngredientToProduct}
                    className="text-xs font-bold text-blue-600 hover:underline"
                  >
                    + {isRTL ? 'إضافة مكون' : 'Add Ingredient'}
                  </button>
                </div>
                <div className="space-y-2">
                  {newProduct.ingredients.map((pi, idx) => (
                    <div key={idx} className="flex gap-2">
                      <select 
                        value={pi.ingredient_id}
                        onChange={e => {
                          const updated = [...newProduct.ingredients];
                          updated[idx].ingredient_id = Number(e.target.value);
                          setNewProduct({...newProduct, ingredients: updated});
                        }}
                        className="flex-1 p-2 bg-gray-50 border border-black/5 rounded-lg text-sm"
                      >
                        {ingredients.map(ing => (
                          <option key={ing.id} value={ing.id}>
                            {language === 'ar' ? ing.name_ar : ing.name} ({ing.unit})
                          </option>
                        ))}
                      </select>
                      <input 
                        type="number"
                        placeholder={isRTL ? 'الكمية' : 'Qty'}
                        value={pi.quantity}
                        onChange={e => {
                          const updated = [...newProduct.ingredients];
                          updated[idx].quantity = Number(e.target.value);
                          setNewProduct({...newProduct, ingredients: updated});
                        }}
                        className="w-24 p-2 bg-gray-50 border border-black/5 rounded-lg text-sm"
                      />
                      <button 
                        type="button"
                        onClick={() => {
                          const updated = newProduct.ingredients.filter((_, i) => i !== idx);
                          setNewProduct({...newProduct, ingredients: updated});
                        }}
                        className="p-2 text-red-500"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 bg-gray-100 rounded-xl font-bold"
                >
                  {t('cancel')}
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-black text-white rounded-xl font-bold flex items-center justify-center gap-2"
                >
                  <Save size={20} />
                  {t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {productToDelete && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl text-center">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={32} />
            </div>
            <h2 className="text-xl font-bold mb-2">
              {isRTL ? 'تأكيد الحذف' : 'Confirm Deletion'}
            </h2>
            <p className="text-gray-500 mb-8">
              {isRTL 
                ? `هل أنت متأكد من حذف "${productToDelete.name_ar}"؟ لا يمكن التراجع عن هذا الإجراء.`
                : `Are you sure you want to delete "${productToDelete.name}"? This action cannot be undone.`}
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setProductToDelete(null)}
                className="flex-1 py-3 bg-gray-100 rounded-xl font-bold"
              >
                {t('cancel')}
              </button>
              <button 
                onClick={handleDelete}
                className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold"
              >
                {t('delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
