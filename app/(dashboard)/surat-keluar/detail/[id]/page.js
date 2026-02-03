'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import { supabase } from '@/lib/supabase';

export default function DetailSuratKeluarPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  const [loading, setLoading] = useState(true);
  const [surat, setSurat] = useState(null);

  useEffect(() => {
    if (id) {
      fetchSuratDetail();
    }
  }, [id]);

  const fetchSuratDetail = async () => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('surat_keluar')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      setSurat(data);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Surat tidak ditemukan');
      router.push('/surat-keluar');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return format(new Date(dateString), 'dd MMMM yyyy', { locale: localeId });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return '-';
    return format(new Date(dateString), 'dd MMMM yyyy, HH:mm', {
      locale: localeId,
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-600 mx-auto" />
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
            href="/surat-keluar"
            className="text-gray-600 hover:text-gray-800 transition"
          >
            ← Kembali
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              📤 Detail Surat Keluar
            </h1>
            <p className="text-gray-600 mt-1">
              Informasi lengkap surat keluar
            </p>
          </div>
        </div>

        <Link
          href={`/surat-keluar/edit/${id}`}
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition flex items-center gap-2"
        >
          <span>✏️</span>
          Edit
        </Link>
      </div>

      {/* Detail Surat */}
      <div className="bg-white rounded-xl shadow-md p-8 space-y-6">
        {/* Nomor Surat */}
        <div className="border-b pb-4">
          <p className="text-sm text-gray-600 mb-1">Nomor Surat</p>
          <p className="text-xl font-bold text-gray-800">
            {surat.no_surat}
          </p>
        </div>

        {/* Grid Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-sm text-gray-600 mb-2">📅 Tanggal Surat</p>
            <p className="text-gray-800 font-medium">
              {formatDate(surat.tanggal_surat)}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-600 mb-2">📤 Tujuan Surat</p>
            <p className="text-gray-800 font-medium">
              {surat.tujuan_surat}
            </p>
          </div>

          <div className="md:col-span-2">
            <p className="text-sm text-gray-600 mb-2">📋 Perihal</p>
            <p className="text-gray-800">{surat.perihal}</p>
          </div>

          {surat.keterangan && (
            <div className="md:col-span-2">
              <p className="text-sm text-gray-600 mb-2">📝 Keterangan</p>
              <p className="text-gray-800 whitespace-pre-wrap">
                {surat.keterangan}
              </p>
            </div>
          )}
        </div>

        {/* File Surat */}
        {surat.file_url && (
          <div className="border-t pt-6">
            <p className="text-sm text-gray-600 mb-3">📎 File Surat</p>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <span className="text-2xl">📄</span>
                </div>
                <div>
                  <p className="font-medium text-gray-800">
                    {surat.file_name || 'File Surat'}
                  </p>
                  <p className="text-sm text-gray-500">
                    Dokumen surat
                  </p>
                </div>
              </div>

              <a
                href={surat.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition flex items-center gap-2"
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
    </div>
  );
}
