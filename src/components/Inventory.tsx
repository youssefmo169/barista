import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { Plus, Trash2, Edit2, Package, AlertCircle } from 'lucide-react';

export default function Inventory() {
  const { t, isRTL, language } = useLanguage();
  const [ingredients, setIngredients] = useState<any[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newIngredient, setNewIngredient] = useState({
    name: '',
    name_ar: '',
    unit: 'g',
    stock_quantity: 0,
    low_stock_threshold: 10
  });

  useEffect(() => {
    fetchIngredients();
  }, []);

  const fetchIngredients = async () => {
    const res = await fetch('/api/ingredients');
    setIngredients(await res.json());
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/ingredients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newIngredient)
    });
    if (res.ok) {
      setShowAddModal(false);
      fetchIngredients();
      setNewIngredient({ name: '', name_ar: '', unit: 'g', stock_quantity: 0, low_stock_threshold: 10 });
    }
  };

  const updateStock = async (id: number, change: number) => {
    const res = await fetch(`/api/ingredients/${id}/stock`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity_change: change, type: 'manual_add' })
    });
    if (res.ok) fetchIngredients();
  };

  return (
    <div className="p-8 bg-[#E4E3E0] min-h-[calc(100vh-64px)]">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{t('inventory')}</h1>
            <p className="text-gray-500">{isRTL ? 'إدارة المكونات والمخزون' : 'Manage ingredients and stock levels'}</p>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-black text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-gray-800 transition-all"
          >
            <Plus size={20} />
            {isRTL ? 'إضافة مكون' : 'Add Ingredient'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ingredients.map(ing => (
            <div key={ing.id} className="bg-white p-6 rounded-2xl shadow-sm border border-black/5">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center text-gray-600">
                  <Package size={24} />
                </div>
                {ing.stock_quantity <= ing.low_stock_threshold && (
                  <div className="flex items-center gap-1 text-amber-600 bg-amber-50 px-2 py-1 rounded-lg text-xs font-bold">
                    <AlertCircle size={14} />
                    {t('lowStock')}
                  </div>
                )}
              </div>
              
              <h3 className="text-lg font-bold mb-1">
                {language === 'ar' ? ing.name_ar : ing.name}
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                {isRTL ? 'الكمية الحالية' : 'Current Stock'}: {ing.stock_quantity} {ing.unit}
              </p>

              <div className="flex gap-2">
                <button 
                  onClick={() => updateStock(ing.id, 10)}
                  className="flex-1 py-2 bg-gray-50 border border-black/5 rounded-xl text-sm font-bold hover:bg-gray-100 transition-colors"
                >
                  +10 {ing.unit}
                </button>
                <button 
                  onClick={() => updateStock(ing.id, 100)}
                  className="flex-1 py-2 bg-gray-50 border border-black/5 rounded-xl text-sm font-bold hover:bg-gray-100 transition-colors"
                >
                  +100 {ing.unit}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
            <h2 className="text-2xl font-bold mb-6">{isRTL ? 'إضافة مكون جديد' : 'Add New Ingredient'}</h2>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">{isRTL ? 'الاسم (EN)' : 'Name (EN)'}</label>
                <input 
                  required
                  value={newIngredient.name}
                  onChange={e => setNewIngredient({...newIngredient, name: e.target.value})}
                  className="w-full p-3 bg-gray-50 border border-black/5 rounded-xl outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{isRTL ? 'الاسم (AR)' : 'Name (AR)'}</label>
                <input 
                  required
                  value={newIngredient.name_ar}
                  onChange={e => setNewIngredient({...newIngredient, name_ar: e.target.value})}
                  className="w-full p-3 bg-gray-50 border border-black/5 rounded-xl outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">{isRTL ? 'الوحدة' : 'Unit'}</label>
                  <select 
                    value={newIngredient.unit}
                    onChange={e => setNewIngredient({...newIngredient, unit: e.target.value})}
                    className="w-full p-3 bg-gray-50 border border-black/5 rounded-xl outline-none"
                  >
                    <option value="g">Grams (g)</option>
                    <option value="ml">Milliliters (ml)</option>
                    <option value="pcs">Pieces (pcs)</option>
                    <option value="kg">Kilograms (kg)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{isRTL ? 'تنبيه النقص' : 'Low Stock Alert'}</label>
                  <input 
                    type="number"
                    value={newIngredient.low_stock_threshold}
                    onChange={e => setNewIngredient({...newIngredient, low_stock_threshold: Number(e.target.value)})}
                    className="w-full p-3 bg-gray-50 border border-black/5 rounded-xl outline-none"
                  />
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
                  className="flex-1 py-3 bg-black text-white rounded-xl font-bold"
                >
                  {t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
