import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET - Ambil detail surat masuk by ID
export async function GET(request, { params }) {
  try {
    const { id } = params;

    const { data, error } = await supabase
      .from('surat_masuk')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { success: false, error: 'Surat tidak ditemukan' },
          { status: 404 }
        );
      }
      throw error;
    }

    return NextResponse.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Error fetching surat masuk:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// PUT - Update surat masuk
export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();

    const updateData = {
      no_surat: body.noSurat,
      tanggal_surat: body.tanggalSurat,
      tanggal_diterima: body.tanggalDiterima,
      asal_surat: body.asalSurat,
      perihal: body.perihal,
      keterangan: body.keterangan || '',
    };

    // Jika ada file baru
    if (body.fileUrl) {
      updateData.file_url = body.fileUrl;
      updateData.file_name = body.fileName;
    }

    const { data, error } = await supabase
      .from('surat_masuk')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: 'Surat masuk berhasil diupdate',
      data
    });

  } catch (error) {
    console.error('Error updating surat masuk:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// DELETE - Hapus surat masuk
export async function DELETE(request, { params }) {
  try {
    const { id } = params;

    const { error } = await supabase
      .from('surat_masuk')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: 'Surat masuk berhasil dihapus'
    });

  } catch (error) {
    console.error('Error deleting surat masuk:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}