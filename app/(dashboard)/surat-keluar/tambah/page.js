'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';
import { supabase } from '@/lib/supabase';

export default function TambahSuratKeluarPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    noSurat: '',
    tanggalSurat: '',
    tujuanSurat: '',
    perihal: '',
    keterangan: '',
    fileUrl: '',
    fileName: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploading(true);
      
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Tipe file tidak didukung. Hanya PDF dan JPG/PNG.');
        return;
      }

      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        toast.error('Ukuran file maksimal 5MB');
        return;
      }

      // Upload via API route
      const formDataUpload = new FormData();
      formDataUpload.append('file', file);
      formDataUpload.append('folder', 'surat-keluar');

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formDataUpload,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Gagal upload file');
      }

      setFormData(prev => ({
        ...prev,
        fileUrl: result.data.fileUrl,
        fileName: result.data.fileName,
      }));
      
      toast.success('File berhasil diupload');
    } catch (error) {
      console.error('Error:', error);
      toast.error(error.message || 'Gagal upload file');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.noSurat || !formData.tujuanSurat || !formData.perihal) {
      toast.error('Mohon lengkapi data yang wajib diisi');
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('surat_keluar')
        .insert([{
          no_surat: formData.noSurat,
          tanggal_surat: formData.tanggalSurat,
          tujuan_surat: formData.tujuanSurat,
          perihal: formData.perihal,
          file_url: formData.fileUrl || null,
          file_name: formData.fileName || null,
          keterangan: formData.keterangan || '',
        }])
        .select();

      if (error) {
        console.error('Database error:', error);
        throw error;
      }

      toast.success('Surat keluar berhasil ditambahkan');
      setTimeout(() => {
        router.push('/surat-keluar');
      }, 1500);
    } catch (error) {
      console.error('Error:', error);
      toast.error(error.message || 'Gagal menambahkan surat');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/surat-keluar"
          className="text-gray-600 hover:text-gray-800 transition"
        >
          ← Kembali
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-800">➕ Tambah Surat Keluar</h1>
          <p className="text-gray-600 mt-1">Inputkan data surat keluar baru</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-8 space-y-6">
        
        {/* Nomor Surat */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nomor Surat <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="noSurat"
            required
            placeholder="Contoh: 001/SK/2024"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            value={formData.noSurat}
            onChange={handleChange}
          />
        </div>

        {/* Tanggal Surat */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tanggal Surat <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            name="tanggalSurat"
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            value={formData.tanggalSurat}
            onChange={handleChange}
          />
        </div>

        {/* Tujuan Surat */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tujuan Surat <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="tujuanSurat"
            required
            placeholder="Contoh: Dinas Kesehatan"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            value={formData.tujuanSurat}
            onChange={handleChange}
          />
        </div>

        {/* Perihal */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Perihal <span className="text-red-500">*</span>
          </label>
          <textarea
            name="perihal"
            required
            rows="3"
            placeholder="Contoh: Permohonan Kerjasama"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            value={formData.perihal}
            onChange={handleChange}
          />
        </div>

        {/* Keterangan */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Keterangan (Opsional)
          </label>
          <textarea
            name="keterangan"
            rows="3"
            placeholder="Tambahkan keterangan tambahan jika diperlukan..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            value={formData.keterangan}
            onChange={handleChange}
          />
        </div>

        {/* Upload File */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload File Surat (PDF/JPG)
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-green-400 transition">
            {formData.fileUrl ? (
              <div className="space-y-3">
                <div className="text-green-600 text-4xl">✅</div>
                <p className="text-sm text-gray-700 font-medium">
                  {formData.fileName}
                </p>
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, fileUrl: '', fileName: '' }))}
                  className="text-red-600 hover:text-red-700 text-sm"
                >
                  Hapus file
                </button>
              </div>
            ) : (
              <div>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="hidden"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className={`cursor-pointer inline-flex flex-col items-center ${
                    uploading ? 'opacity-50' : ''
                  }`}
                >
                  <span className="text-4xl mb-2">📎</span>
                  <span className="text-sm text-gray-600">
                    {uploading ? 'Mengupload...' : 'Klik untuk upload file'}
                  </span>
                  <span className="text-xs text-gray-500 mt-1">
                    PDF, JPG, PNG (Maks. 5MB)
                  </span>
                </label>
              </div>
            )}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={loading || uploading}
            className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg hover:bg-green-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Menyimpan...' : '💾 Simpan Surat'}
          </button>
          <Link
            href="/surat-keluar"
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium text-center"
          >
            Batal
          </Link>
        </div>
      </form>
    </div>
  );
}