"use client";

export const dynamic = 'force-dynamic';

import { useEffect, useState } from "react";
import { Wallet, Package, ShoppingBag, TrendingUp, Loader2 } from "lucide-react";
import { getDashboardStats } from "@/lib/products";

export default function Home() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const data = await getDashboardStats();
        setStats(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Toplam Net Kâr"
          value={`₺${stats?.totalProfit.toFixed(2)}`}
          icon={TrendingUp}
          color="bg-emerald-500"
        />
        <StatsCard
          title="Toplam Ciro"
          value={`₺${stats?.totalRevenue.toFixed(2)}`}
          icon={Wallet}
          color="bg-blue-500"
        />
        <StatsCard
          title="Satılan Adet"
          value={stats?.soldCount}
          icon={ShoppingBag}
          color="bg-purple-500"
        />
        <StatsCard
          title="Stoktaki Ürünler"
          value={stats?.forSaleCount}
          icon={Package}
          color="bg-orange-500"
        />
      </div>

      <div className="mt-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Finansal Özet</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-gray-500 text-sm mb-1">Stok Maliyeti (Satışta Olanlar)</p>
            <h3 className="text-2xl font-bold text-gray-900">₺{stats?.inventoryValue.toFixed(2)}</h3>
            <p className="text-xs text-gray-400 mt-2">Henüz satılmamış ürünlerin toplam alış maliyeti.</p>
          </div>
          {/* Placeholder for future charts */}
          <div className="flex items-center justify-center text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-lg p-4">
            Grafikler yakında eklenecek...
          </div>
        </div>
      </div>
    </div>
  );
}

function StatsCard({ title, value, icon: Icon, color }: any) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900 mt-1">{value}</h3>
      </div>
      <div className={`p-3 rounded-lg ${color} bg-opacity-10`}>
        <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
      </div>
    </div>
  );
}
