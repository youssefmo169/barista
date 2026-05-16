import { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Download
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export default function Reports() {
  const { t, isRTL, language } = useLanguage();
  const [dailySales, setDailySales] = useState<any[]>([]);
  const [monthlyData, setMonthlyData] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    fetchDaily();
    fetchMonthly();
  }, [selectedDate]);

  const fetchDaily = async () => {
    const res = await fetch(`/api/reports/daily?date=${selectedDate}`);
    setDailySales(await res.json());
  };

  const fetchMonthly = async () => {
    const now = new Date(selectedDate);
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = String(now.getFullYear());
    const res = await fetch(`/api/reports/monthly?month=${month}&year=${year}`);
    setMonthlyData(await res.json());
  };

  const COLORS = ['#000000', '#444444', '#888888', '#AAAAAA', '#CCCCCC'];

  return (
    <div className="p-8 bg-[#E4E3E0] min-h-[calc(100vh-64px)]">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{t('reports')}</h1>
            <p className="text-gray-500">{isRTL ? 'تحليل المبيعات والأداء' : 'Sales and performance analytics'}</p>
          </div>
          <div className="flex gap-4">
            <input 
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="p-3 bg-white border border-black/5 rounded-xl outline-none font-bold"
            />
            <button className="bg-black text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2">
              <Download size={20} />
              {isRTL ? 'تصدير' : 'Export'}
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard 
            title={t('sales')} 
            value={`${monthlyData?.summary?.total_sales?.toFixed(2) || 0} EGP`}
            icon={<DollarSign className="text-emerald-600" />}
            trend="+12%"
            isUp={true}
          />
          <StatCard 
            title={isRTL ? 'عدد المعاملات' : 'Transactions'} 
            value={monthlyData?.summary?.total_transactions || 0}
            icon={<ShoppingBag className="text-blue-600" />}
            trend="+5%"
            isUp={true}
          />
          <StatCard 
            title={t('discount')} 
            value={`${monthlyData?.summary?.total_discounts?.toFixed(2) || 0} EGP`}
            icon={<ArrowDownRight className="text-red-600" />}
            trend="-2%"
            isUp={false}
          />
          <StatCard 
            title={t('netProfit')} 
            value={`${(monthlyData?.summary?.total_sales * 0.4).toFixed(2) || 0} EGP`}
            icon={<TrendingUp className="text-indigo-600" />}
            trend="+15%"
            isUp={true}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Chart */}
          <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-black/5">
            <h3 className="text-xl font-bold mb-6">{isRTL ? 'نظرة عامة على المبيعات' : 'Sales Overview'}</h3>
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData?.bestSellers || []}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="total_qty" fill="#000000" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Best Sellers */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-black/5">
            <h3 className="text-xl font-bold mb-6">{t('bestSellers')}</h3>
            <div className="space-y-6">
              {monthlyData?.bestSellers?.map((item: any, index: number) => (
                <div key={index} className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center font-bold text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-sm">{item.name}</h4>
                    <div className="w-full bg-gray-100 h-2 rounded-full mt-1 overflow-hidden">
                      <div 
                        className="bg-black h-full" 
                        style={{ width: `${(item.total_qty / monthlyData.bestSellers[0].total_qty) * 100}%` }}
                      />
                    </div>
                  </div>
                  <span className="font-bold text-sm">{item.total_qty}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-3xl shadow-sm border border-black/5 overflow-hidden">
          <div className="p-8 border-b border-black/5">
            <h3 className="text-xl font-bold">{isRTL ? 'المعاملات الأخيرة' : 'Recent Transactions'}</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-start">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-8 py-4 font-bold">{isRTL ? 'رقم الفاتورة' : 'ID'}</th>
                  <th className="px-8 py-4 font-bold">{isRTL ? 'الكاشير' : 'Cashier'}</th>
                  <th className="px-8 py-4 font-bold">{isRTL ? 'المبلغ' : 'Amount'}</th>
                  <th className="px-8 py-4 font-bold">{isRTL ? 'الخصم' : 'Discount'}</th>
                  <th className="px-8 py-4 font-bold">{isRTL ? 'طريقة الدفع' : 'Payment'}</th>
                  <th className="px-8 py-4 font-bold">{isRTL ? 'الوقت' : 'Time'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {dailySales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-8 py-4 font-bold">#{sale.id}</td>
                    <td className="px-8 py-4">{sale.cashier_name}</td>
                    <td className="px-8 py-4 font-bold">{sale.total_amount.toFixed(2)}</td>
                    <td className="px-8 py-4 text-red-500">-{sale.discount.toFixed(2)}</td>
                    <td className="px-8 py-4">
                      <span className="px-2 py-1 bg-gray-100 rounded-lg text-[10px] font-bold uppercase">
                        {sale.payment_method}
                      </span>
                    </td>
                    <td className="px-8 py-4 text-gray-500 text-sm">
                      {new Date(sale.timestamp).toLocaleTimeString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, trend, isUp }: any) {
  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-black/5">
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-gray-50 rounded-2xl">
          {icon}
        </div>
        <div className={`flex items-center gap-1 text-xs font-bold ${isUp ? 'text-emerald-600' : 'text-red-600'}`}>
          {isUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {trend}
        </div>
      </div>
      <h4 className="text-gray-500 text-sm font-medium mb-1">{title}</h4>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}
