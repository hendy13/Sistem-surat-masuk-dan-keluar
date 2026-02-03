'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { supabase } from '@/lib/supabase';
import StatusBadge from '@/components/StatusBadge';

export default function DetailSuratMasukPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  const [loading, setLoading] = useState(true);
  const [surat, setSurat] = useState(null);
  const [showTinjauModal, setShowTinjauModal] = useState(false);
  const [catatan, setCatatan] = useState('');

  useEffect(() => {
    if (id) {
      fetchSuratDetail();
    }
  }, [id]);

  const fetchSuratDetail = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('surat_masuk')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      setSurat(data);
      
      // Jika status masih "Belum Dibaca", update ke "Sudah Dibaca"
      if (data && data.status === 'Belum Dibaca') {
        updateStatus('Sudah Dibaca');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Surat tidak ditemukan');
      router.push('/surat-masuk');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (newStatus, catatanValue = '') => {
    try {
      const updateData = { status: newStatus };

      if (newStatus === 'Sudah Dibaca') {
        updateData.dibaca_pada = new Date().toISOString();
      }

      if (newStatus === 'Ditinjau' && catatanValue) {
        updateData.catatan = catatanValue;
      }

      const { error } = await supabase
        .from('surat_masuk')
        .update(updateData)
        .eq('id', id);

      if (error) throw error;

      // Refresh data
      fetchSuratDetail();
      
      if (newStatus === 'Ditinjau') {
        toast.success('Surat berhasil ditinjau');
        setShowTinjauModal(false);
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Gagal update status');
    }
  };

  const handleTinjau = () => {
    if (surat.status === 'Ditinjau') {
      toast.error('Surat sudah ditinjau');
      return;
    }
    setShowTinjauModal(true);
  };

  const submitTinjau = () => {
    updateStatus('Ditinjau', catatan);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return format(new Date(dateString), 'dd MMMM yyyy', { locale: localeId });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    return format(new Date(dateString), 'dd MMMM yyyy, HH:mm', { locale: localeId });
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

  if (!surat) {
    return null;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-4">
          <Link
            href="/surat-masuk"
            className="text-gray-600 hover:text-gray-800 transition"
          >
            ← Kembali
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">📥 Detail Surat Masuk</h1>
            <p className="text-gray-600 mt-1">Informasi lengkap surat masuk</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          {surat.status !== 'Ditinjau' && (
            <button
              onClick={handleTinjau}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition flex items-center gap-2"
            >
              <span>✅</span>
              Tinjau Surat
            </button>
          )}
          <Link
            href={`/surat-masuk/edit/${id}`}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
          >
            <span>✏️</span>
            Edit
          </Link>
        </div>
      </div>

      {/* Status Badge */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 mb-2">Status Surat:</p>
            <StatusBadge status={surat.status} />
          </div>
          {surat.dibaca_pada && (
            <div className="text-right">
              <p className="text-sm text-gray-600">Dibaca pada:</p>
              <p className="text-sm font-medium text-gray-800">
                {formatDateTime(surat.dibaca_pada)}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Detail Surat */}
      <div className="bg-white rounded-xl shadow-md p-8 space-y-6">
        
        {/* Nomor Surat */}
        <div className="border-b pb-4">
          <p className="text-sm text-gray-600 mb-1">Nomor Surat</p>
          <p className="text-xl font-bold text-gray-800">{surat.no_surat}</p>
        </div>

        {/* Grid Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Tanggal Surat */}
          <div>
            <p className="text-sm text-gray-600 mb-2">📅 Tanggal Surat</p>
            <p className="text-gray-800 font-medium">
              {formatDate(surat.tanggal_surat)}
            </p>
          </div>

          {/* Tanggal Diterima */}
          <div>
            <p className="text-sm text-gray-600 mb-2">📥 Tanggal Diterima</p>
            <p className="text-gray-800 font-medium">
              {formatDate(surat.tanggal_diterima)}
            </p>
          </div>

          {/* Asal Surat */}
          <div className="md:col-span-2">
            <p className="text-sm text-gray-600 mb-2">📤 Asal Surat</p>
            <p className="text-gray-800 font-medium">{surat.asal_surat}</p>
          </div>

          {/* Perihal */}
          <div className="md:col-span-2">
            <p className="text-sm text-gray-600 mb-2">📋 Perihal</p>
            <p className="text-gray-800">{surat.perihal}</p>
          </div>

          {/* Keterangan */}
          {surat.keterangan && (
            <div className="md:col-span-2">
              <p className="text-sm text-gray-600 mb-2">📝 Keterangan</p>
              <p className="text-gray-800 whitespace-pre-wrap">{surat.keterangan}</p>
            </div>
          )}

          {/* Catatan Tinjauan */}
          {surat.catatan && (
            <div className="md:col-span-2 bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-sm text-green-800 font-medium mb-2">
                ✅ Catatan Tinjauan
              </p>
              <p className="text-gray-800 whitespace-pre-wrap">{surat.catatan}</p>
            </div>
          )}
        </div>

        {/* File Surat */}
        {surat.file_url && (
          <div className="border-t pt-6">
            <p className="text-sm text-gray-600 mb-3">📎 File Surat</p>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <span className="text-2xl">📄</span>
                </div>
                <div>
                  <p className="font-medium text-gray-800">
                    {surat.file_name || 'File Surat'}
                  </p>
                  <p className="text-sm text-gray-500">Dokumen surat</p>
                </div>
              </div>
              
              <a
                href={surat.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
              >
                <span>👁️</span>
                Lihat File
              </a>
            </div>
          </div>
        )}

        {/* Metadata */}
        <div className="border-t pt-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-500">
          <div>
            <p>Dibuat pada: {formatDateTime(surat.created_at)}</p>
          </div>
          <div>
            <p>Terakhir diupdate: {formatDateTime(surat.updated_at)}</p>
          </div>
        </div>
      </div>

      {/* Modal Tinjau */}
      {showTinjauModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-800">
                ✅ Tinjau Surat
              </h3>
              <button
                onClick={() => setShowTinjauModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Catatan Tinjauan (Opsional)
              </label>
              <textarea
                rows="4"
                placeholder="Tambahkan catatan tinjauan jika diperlukan..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={submitTinjau}
                className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition font-medium"
              >
                Konfirmasi Tinjau
              </button>
              <button
                onClick={() => setShowTinjauModal(false)}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}