'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';
import { supabase } from '@/lib/supabase';

export default function EditSuratKeluarPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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

      if (data) {
        setFormData({
          noSurat: data.no_surat || '',
          tanggalSurat: data.tanggal_surat || '',
          tujuanSurat: data.tujuan_surat || '',
          perihal: data.perihal || '',
          keterangan: data.keterangan || '',
          fileUrl: data.file_url || '',
          fileName: data.file_name || '',
        });
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Surat tidak ditemukan');
      router.push('/surat-keluar');
    } finally {
      setLoading(false);
    }
  };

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

      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(7);
      const fileExt = file.name.split('.').pop();
      const fileName = `${timestamp}_${randomString}.${fileExt}`;
      const filePath = `surat-keluar/${fileName}`;

      const { data, error } = await supabase.storage
        .from('surat-files')
        .upload(filePath, file, {
          contentType: file.type,
          upsert: false
        });

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('surat-files')
        .getPublicUrl(filePath);

      setFormData(prev => ({
        ...prev,
        fileUrl: publicUrl,
        fileName: file.name,
      }));
      
      toast.success('File berhasil diupload');
    } catch (error) {
      console.error('Error:', error);
      toast.error('Gagal upload file');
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
      setSaving(true);

      const updateData = {
        no_surat: formData.noSurat,
        tanggal_surat: formData.tanggalSurat,
        tujuan_surat: formData.tujuanSurat,
        perihal: formData.perihal,
        keterangan: formData.keterangan || '',
      };

      if (formData.fileUrl) {
        updateData.file_url = formData.fileUrl;
        updateData.file_name = formData.fileName;
      }

      const { error } = await supabase
        .from('surat_keluar')
        .update(updateData)
        .eq('id', id);

      if (error) throw error;

      toast.success('Surat keluar berhasil diupdate');
      setTimeout(() => {
        router.push('/surat-keluar');
      }, 1500);
    } catch (error) {
      console.error('Error:', error);
      toast.error(error.message || 'Gagal mengupdate surat');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat data...</p>
        </div>
      </div>
    );
  }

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
          <h1 className="text-3xl font-bold text-gray-800">✏️ Edit Surat Keluar</h1>
          <p className="text-gray-600 mt-1">Perbarui data surat keluar</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-8 space-y-6">
        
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

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload File Surat (PDF/JPG)
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-green-400 transition">
            {formData.fileUrl ? (
              <div className="space-y-3">
                <div className="text-green-600 text-4xl">✅</div>
                <p className="text-sm text-gray-700 font-medium">
                  {formData.fileName || 'File tersimpan'}
                </p>
                <div className="flex gap-2 justify-center">
                  <a
                    href={formData.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700 text-sm"
                  >
                    Lihat file
                  </a>
                  <span className="text-gray-400">|</span>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, fileUrl: '', fileName: '' }))}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Hapus file
                  </button>
                </div>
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
                    {uploading ? 'Mengupload...' : 'Klik untuk upload file baru'}
                  </span>
                  <span className="text-xs text-gray-500 mt-1">
                    PDF, JPG, PNG (Maks. 5MB)
                  </span>
                </label>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={saving || uploading}
            className="flex-1 bg-green-600 text-white py-3 px-6 rounded-lg hover:bg-green-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Menyimpan...' : '💾 Update Surat'}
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