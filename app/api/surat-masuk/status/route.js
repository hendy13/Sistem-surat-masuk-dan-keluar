import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// PUT - Update status surat masuk
export async function PUT(request) {
  try {
    const body = await request.json();
    const { id, status, catatan } = body;

    if (!id || !status) {
      return NextResponse.json(
        { success: false, error: 'ID dan status harus diisi' },
        { status: 400 }
      );
    }

    const updateData = { status };

    // Jika status berubah ke "Sudah Dibaca", catat waktu dibaca
    if (status === 'Sudah Dibaca') {
      updateData.dibaca_pada = new Date().toISOString();
    }

    // Jika status "Ditinjau", simpan catatan
    if (status === 'Ditinjau' && catatan) {
      updateData.catatan = catatan;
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
      message: 'Status surat berhasil diupdate',
      data
    });

  } catch (error) {
    console.error('Error updating status:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}