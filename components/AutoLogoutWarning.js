'use client';

import { useEffect } from 'react';

export default function AutoLogoutWarning({ show, countdown, onExtend }) {
  useEffect(() => {
    console.log('🎨 AutoLogoutWarning render - show:', show, 'countdown:', countdown);
  }, [show, countdown]);

  if (!show) {
    console.log('❌ Modal hidden (show=false)');
    return null;
  }

  console.log('✅ Modal visible!');

  const minutes = Math.floor(countdown / 60);
  const seconds = countdown % 60;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4"
      style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-bounce-in">
        
        {/* Icon */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-yellow-100 rounded-full mb-4">
            <span className="text-5xl">⏰</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800">
            Sesi Akan Berakhir
          </h2>
        </div>

        {/* Message */}
        <div className="text-center mb-8">
          <p className="text-gray-600 mb-4">
            Anda tidak aktif dalam waktu yang lama. Sesi Anda akan berakhir dalam:
          </p>
          
          {/* Countdown */}
          <div className="bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-xl py-6 px-4">
            <div className="text-5xl font-bold mb-2">
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </div>
            <p className="text-sm opacity-90">
              {countdown > 60 ? 'menit tersisa' : 'detik tersisa'}
            </p>
          </div>
        </div>

        {/* Buttons */}
        <div className="space-y-3">
          <button
            onClick={() => {
              console.log('🖱️ User clicked extend session');
              onExtend();
            }}
            className="w-full bg-blue-600 text-white py-4 px-6 rounded-xl hover:bg-blue-700 transition font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            ✅ Perpanjang Sesi
          </button>
          
          <p className="text-xs text-gray-500 text-center">
            Klik tombol di atas untuk melanjutkan aktivitas Anda
          </p>
        </div>

      </div>

      <style jsx>{`
        @keyframes bounce-in {
          0% {
            transform: scale(0.8);
            opacity: 0;
          }
          50% {
            transform: scale(1.05);
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        .animate-bounce-in {
          animation: bounce-in 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}
