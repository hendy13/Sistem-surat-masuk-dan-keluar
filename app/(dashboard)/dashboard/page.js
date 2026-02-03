'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import StatusBadge from '@/components/StatusBadge';

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalSuratMasuk: 0,
    totalSuratKeluar: 0,
    suratBelumDibaca: 0,
    suratSudahDibaca: 0,
    suratDitinjau: 0,
  });
  const [recentSuratMasuk, setRecentSuratMasuk] = useState([]);
  const [recentSuratKeluar, setRecentSuratKeluar] = useState([]);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchDashboardData();
    }
  }, [status]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch Surat Masuk
      const { data: suratMasukData, error: errorMasuk } = await supabase
        .from('surat_masuk')
        .select('*')
        .order('created_at', { ascending: false });

      if (errorMasuk) throw errorMasuk;

      // Fetch Surat Keluar
      const { data: suratKeluarData, error: errorKeluar } = await supabase
        .from('surat_keluar')
        .select('*')
        .order('created_at', { ascending: false });

      if (errorKeluar) throw errorKeluar;

      // Hitung statistik
      const belumDibaca = suratMasukData.filter(s => s.status === 'Belum Dibaca').length;
      const sudahDibaca = suratMasukData.filter(s => s.status === 'Sudah Dibaca').length;
      const ditinjau = suratMasukData.filter(s => s.status === 'Ditinjau').length;

      setStats({
        totalSuratMasuk: suratMasukData.length,
        totalSuratKeluar: suratKeluarData.length,
        suratBelumDibaca: belumDibaca,
        suratSudahDibaca: sudahDibaca,
        suratDitinjau: ditinjau,
      });

      // Ambil 5 surat terbaru
      setRecentSuratMasuk(suratMasukData.slice(0, 5));
      setRecentSuratKeluar(suratKeluarData.slice(0, 5));

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return format(new Date(dateString), 'dd MMM yyyy', { locale: localeId });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Selamat datang, <span className="font-medium">{session?.user?.name}</span>
          </p>
        </div>
        <div className="text-right text-sm text-gray-500">
          <p>{format(new Date(), 'EEEE, dd MMMM yyyy', { locale: localeId })}</p>
          <p>{format(new Date(), 'HH:mm')} WIB</p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        
        {/* Card: Total Surat Masuk */}
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500 hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Surat Masuk</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">
                {stats.totalSuratMasuk}
              </p>
            </div>
            <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-3xl">📥</span>
            </div>
          </div>
        </div>

        {/* Card: Total Surat Keluar */}
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500 hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Surat Keluar</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">
                {stats.totalSuratKeluar}
              </p>
            </div>
            <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center">
              <span className="text-3xl">📤</span>
            </div>
          </div>
        </div>

        {/* Card: Belum Dibaca */}
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-red-500 hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Belum Dibaca</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">
                {stats.suratBelumDibaca}
              </p>
            </div>
            <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center">
              <span className="text-3xl">🔴</span>
            </div>
          </div>
        </div>

        {/* Card: Sudah Dibaca */}
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-yellow-500 hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Sudah Dibaca</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">
                {stats.suratSudahDibaca}
              </p>
            </div>
            <div className="w-14 h-14 bg-yellow-100 rounded-full flex items-center justify-center">
              <span className="text-3xl">🟡</span>
            </div>
          </div>
        </div>

        {/* Card: Ditinjau */}
        <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-600 hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Ditinjau</p>
              <p className="text-3xl font-bold text-gray-800 mt-2">
                {stats.suratDitinjau}
              </p>
            </div>
            <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center">
              <span className="text-3xl">🟢</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-linear-to-r from-blue-600 to-blue-700 rounded-xl shadow-lg p-6 text-black">
        <h2 className="text-xl font-bold mb-4">⚡ Aksi Cepat</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            href="/surat-masuk/tambah"
            className="bg-white text-blue-600 px-6 py-4 rounded-lg font-medium hover:bg-blue-50 transition flex items-center gap-3 group"
          >
            <span className="text-2xl group-hover:scale-110 transition-transform">📥</span>
            <span>Tambah Surat Masuk</span>
          </Link>
          <Link
            href="/surat-keluar/tambah"
            className="bg-white text-blue-600 px-6 py-4 rounded-lg font-medium hover:bg-blue-50 transition flex items-center gap-3 group"
          >
            <span className="text-2xl group-hover:scale-110 transition-transform">📤</span>
            <span>Tambah Surat Keluar</span>
          </Link>
        </div>
      </div>

      {/* Recent Data Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Recent Surat Masuk */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">📥 Surat Masuk Terbaru</h2>
            <Link 
              href="/surat-masuk"
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Lihat Semua →
            </Link>
          </div>

          {recentSuratMasuk.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="text-4xl mb-2">📭</p>
              <p>Belum ada surat masuk</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentSuratMasuk.map((surat) => (
                <Link
                  key={surat.id}
                  href={`/surat-masuk/detail/${surat.id}`}
                  className="block p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-md transition"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <p className="font-medium text-gray-800 text-sm">
                        {surat.no_surat}
                      </p>
                      <p className="text-gray-600 text-xs mt-1">
                        {surat.asal_surat}
                      </p>
                    </div>
                    <StatusBadge status={surat.status} />
                  </div>
                  <p className="text-gray-700 text-sm line-clamp-1">
                    {surat.perihal}
                  </p>
                  <p className="text-gray-500 text-xs mt-2">
                    {formatDate(surat.tanggal_surat)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Surat Keluar */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">📤 Surat Keluar Terbaru</h2>
            <Link 
              href="/surat-keluar"
              className="text-green-600 hover:text-green-700 text-sm font-medium"
            >
              Lihat Semua →
            </Link>
          </div>

          {recentSuratKeluar.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="text-4xl mb-2">📭</p>
              <p>Belum ada surat keluar</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentSuratKeluar.map((surat) => (
                <Link
                  key={surat.id}
                  href={`/surat-keluar/detail/${surat.id}`}
                  className="block p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:shadow-md transition"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <p className="font-medium text-gray-800 text-sm">
                        {surat.no_surat}
                      </p>
                      <p className="text-gray-600 text-xs mt-1">
                        Kepada: {surat.tujuan_surat}
                      </p>
                    </div>
                  </div>
                  <p className="text-gray-700 text-sm line-clamp-1">
                    {surat.perihal}
                  </p>
                  <p className="text-gray-500 text-xs mt-2">
                    {formatDate(surat.tanggal_surat)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

    </div>
  );
}