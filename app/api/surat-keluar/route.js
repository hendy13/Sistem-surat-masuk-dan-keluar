import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// GET - Ambil semua surat keluar
export async function GET() {
  try {
    const { data, error } = await supabase
      .from('surat_keluar')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Error fetching surat keluar:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// POST - Tambah surat keluar baru
export async function POST(request) {
  try {
    const body = await request.json();
    
    if (!body.noSurat || !body.tujuanSurat || !body.perihal) {
      return NextResponse.json(
        { success: false, error: 'Data tidak lengkap' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('surat_keluar')
      .insert([{
        no_surat: body.noSurat,
        tanggal_surat: body.tanggalSurat,
        tujuan_surat: body.tujuanSurat,
        perihal: body.perihal,
        file_url: body.fileUrl || null,
        file_name: body.fileName || null,
        keterangan: body.keterangan || '',
      }])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: 'Surat keluar berhasil ditambahkan',
      data
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating surat keluar:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}