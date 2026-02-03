import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET - Ambil semua surat masuk
export async function GET() {
  try {
    const { data, error } = await supabase
      .from('surat_masuk')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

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

// POST - Tambah surat masuk baru
export async function POST(request) {
  try {
    const body = await request.json();
    
    // Validasi data
    if (!body.noSurat || !body.asalSurat || !body.perihal) {
      return NextResponse.json(
        { success: false, error: 'Data tidak lengkap' },
        { status: 400 }
      );
    }

    // Insert ke Supabase
    const { data, error } = await supabase
      .from('surat_masuk')
      .insert([{
        no_surat: body.noSurat,
        tanggal_surat: body.tanggalSurat,
        tanggal_diterima: body.tanggalDiterima,
        asal_surat: body.asalSurat,
        perihal: body.perihal,
        file_url: body.fileUrl || null,
        file_name: body.fileName || null,
        keterangan: body.keterangan || '',
        status: 'Belum Dibaca',
        catatan: '',
        dibaca_pada: null,
      }])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: 'Surat masuk berhasil ditambahkan',
      data
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating surat masuk:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}