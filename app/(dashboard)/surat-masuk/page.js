'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast, { Toaster } from 'react-hot-toast';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { supabase } from '@/lib/supabase';
import StatusBadge from '@/components/StatusBadge';
import { generateLaporanSuratMasuk } from '@/components/PdfGenerator';

export default function SuratMasukPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [suratList, setSuratList] = useState([]);
  const [filteredSurat, setFilteredSurat] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchSuratMasuk();
  }, []);

  useEffect(() => {
    filterData();
  }, [searchQuery, filterStatus, suratList]);

  const fetchSuratMasuk = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('surat_masuk')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setSuratList(data || []);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Gagal memuat data');
    } finally {
      setLoading(false);
    }
  };

  const filterData = () => {
    let filtered = [...suratList];

    if (searchQuery) {
      filtered = filtered.filter(surat => 
        surat.no_surat.toLowerCase().includes(searchQuery.toLowerCase()) ||
        surat.asal_surat.toLowerCase().includes(searchQuery.toLowerCase()) ||
        surat.perihal.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(surat => surat.status === filterStatus);
    }

    setFilteredSurat(filtered);
  };

  const handleDelete = async (id) => {
    if (!confirm('Apakah Anda yakin ingin menghapus surat ini?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('surat_masuk')
        .delete()
        .eq('id', id);

      if (error) throw error;

      toast.success('Surat berhasil dihapus');
      fetchSuratMasuk();
    } catch (error) {
      console.error('Error:', error);
      toast.error('Gagal menghapus surat');
    }
  };

  const handleGeneratePDF = () => {
    if (filteredSurat.length === 0) {
      toast.error('Tidak ada data untuk dicetak');
      return;
    }
    
    generateLaporanSuratMasuk(filteredSurat, {
      start: null,
      end: null
    });
    
    toast.success('PDF berhasil di-generate');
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
          <p className="mt-4 text-gray-600">Memuat data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">📥 Surat Masuk</h1>
          <p className="text-gray-600 mt-1">Kelola data surat masuk</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleGeneratePDF}
            className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition flex items-center gap-2 font-medium"
          >
            <span className="text-xl">📄</span>
            Cetak PDF
          </button>
          <Link
            href="/surat-masuk/tambah"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition flex items-center gap-2 font-medium"
          >
            <button className="bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center gap-2">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              Tambah Surat
            </button>
          </Link>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              🔍 Cari Surat
            </label>
            <input
              type="text"
              placeholder="Cari berdasarkan nomor, asal, atau perihal..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Filter Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              🎯 Filter Status
            </label>
            <select
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">Semua Status</option>
              <option value="Belum Dibaca">🔴 Belum Dibaca</option>
              <option value="Sudah Dibaca">🟡 Sudah Dibaca</option>
              <option value="Ditinjau">🟢 Ditinjau</option>
            </select>
          </div>
        </div>

        <div className="mt-4 text-sm text-gray-600">
          Menampilkan <span className="font-bold">{filteredSurat.length}</span> dari{' '}
          <span className="font-bold">{suratList.length}</span> surat
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        {filteredSurat.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-6xl mb-4">📭</p>
            <p className="text-gray-500 text-lg">
              {searchQuery || filterStatus !== 'all' 
                ? 'Tidak ada surat yang sesuai dengan pencarian'
                : 'Belum ada surat masuk'
              }
            </p>
            {!searchQuery && filterStatus === 'all' && (
              <Link
                href="/surat-masuk/tambah"
                className="inline-block mt-4 text-blue-600 hover:text-blue-700 font-medium"
              >
                Tambah surat pertama →
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    No
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nomor Surat
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tanggal
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Asal Surat
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Perihal
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredSurat.map((surat, index) => (
                  <tr key={surat.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {surat.no_surat}
                      </div>
                      <div className="text-xs text-gray-500">
                        Diterima: {formatDate(surat.tanggal_diterima)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(surat.tanggal_surat)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {surat.asal_surat}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-xs truncate">
                        {surat.perihal}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={surat.status} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/surat-masuk/detail/${surat.id}`}
                          className="text-blue-600 hover:text-blue-800 transition"
                          title="Lihat Detail"
                        >
                          👁️
                        </Link>
                        <Link
                          href={`/surat-masuk/edit/${surat.id}`}
                          className="text-green-600 hover:text-green-800 transition"
                          title="Edit"
                        >
                          ✏️
                        </Link>
                        <button
                          onClick={() => handleDelete(surat.id)}
                          className="text-red-600 hover:text-red-800 transition"
                          title="Hapus"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}