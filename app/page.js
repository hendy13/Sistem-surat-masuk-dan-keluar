'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Image from 'next/image';

export default function LandingPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title: 'Sistem Surat Menyurat Terintegrasi',
      subtitle: 'Kini kelola data surat jadi lebih praktis dan aman',
      icon: '📧',
      gradient: 'from-pink-600 to-purple-600'
    },
    {
      title: 'Kegiatan Perkantoran Lebih Terstruktur',
      subtitle: 'Proses kegiatan pelaksanaan perkantoran jadi lebih terorganisir',
      icon: '📊',
      gradient: 'from-purple-600 to-pink-600'
    }
  ];

  // Auto slide
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  // Redirect if already logged in
  useEffect(() => {
    if (status === 'authenticated') {
      console.log('Already authenticated, redirecting to dashboard');
      window.location.href = '/dashboard';
    }
  }, [status]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Navbar - UPDATED: With Logo Image */}
      <nav className="bg-gradient-to-r from-blue-900 to-indigo-900 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 sm:h-20">
            {/* Logo - UPDATED: Real Logo Image (White) */}
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="relative w-10 h-10 sm:w-12 sm:h-12">
                <Image
                  src="/images/logo.png"
                  alt="Logo KOMINFO"
                  fill
                  className="object-contain logo-white"
                  priority
                />
              </div>
              <div>
                <h1 className="text-base sm:text-xl font-bold text-white">DISKOMINFO</h1>
                <p className="text-xs text-blue-200">Kabupaten Kendal</p>
              </div>
            </div>

            {/* Login Button */}
            <Link
              href="/login"
              className="bg-white text-blue-900 px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:bg-blue-50 hover:shadow-xl transition-all duration-300 font-semibold flex items-center gap-1 sm:gap-2 text-sm sm:text-base transform hover:scale-105"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
              <span className="hidden sm:inline">Login</span>
              <span className="sm:hidden">Masuk</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section with Slider */}
      <main className="flex-1 relative overflow-hidden">
        {/* 
          CARA GANTI BACKGROUND:
          
          Option 1: Pakai Gambar dari folder public
          1. Taruh gambar di folder: public/images/background.jpg
          2. Uncomment baris di bawah ini dan comment bagian "Background Decorations"
          
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: "url('/images/background.jpg')" }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-900/70 to-purple-900/70"></div>
          </div>
          
          Option 2: Pakai Gambar dari URL
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: "url('https://example.com/image.jpg')" }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-900/70 to-purple-900/70"></div>
          </div>
        */}

        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/images/background.jpg')" }}
        >
          {/* Overlay gelap agar teks tetap terbaca */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-900/70 to-purple-900/70"></div>
        </div>

        {/* Slider */}
        <div className="relative h-full flex items-center justify-center px-4 py-12 sm:py-20">
          <div className="max-w-4xl w-full text-center relative z-10">
            
            {/* Slides */}
            {slides.map((slide, index) => (
              <div
                key={index}
                className={`transition-all duration-700 ${
                  index === currentSlide 
                    ? 'opacity-100 transform translate-y-0' 
                    : 'opacity-0 transform translate-y-10 absolute inset-0'
                }`}
              >
                {/* Icon */}
                <div className="mb-6 sm:mb-8 flex justify-center">
                  <div className={`w-20 h-20 sm:w-32 sm:h-32 bg-gradient-to-br ${slide.gradient} rounded-2xl sm:rounded-3xl shadow-2xl flex items-center justify-center transform hover:scale-110 transition-transform duration-300`}>
                    <span className="text-4xl sm:text-6xl">{slide.icon}</span>
                  </div>
                </div>

                {/* Title */}
                <h2 className={`text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 bg-gradient-to-r ${slide.gradient} bg-clip-text text-transparent px-4`}>
                  {slide.title}
                </h2>

                {/* Subtitle */}
                <p className="text-base sm:text-xl md:text-2xl text-white mb-8 sm:mb-12 max-w-2xl mx-auto px-4 drop-shadow-lg">
                  {slide.subtitle}
                </p>

                {/* CTA Button */}
                <Link
                  href="/login"
                  className={`inline-flex items-center gap-2 sm:gap-3 bg-gradient-to-r ${slide.gradient} text-white px-6 sm:px-10 py-3 sm:py-5 rounded-xl text-base sm:text-lg font-semibold hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 hover:scale-105`}
                >
                  <span>Mulai Sekarang</span>
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
              </div>
            ))}

            {/* Navigation Arrows */}
            <button
              onClick={prevSlide}
              className="hidden sm:block absolute left-2 md:left-4 top-1/2 transform -translate-y-1/2 bg-white/80 backdrop-blur-sm p-2 md:p-3 rounded-full shadow-lg hover:bg-white transition-all hover:scale-110"
              aria-label="Previous slide"
            >
              <svg className="w-5 h-5 md:w-6 md:h-6 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={nextSlide}
              className="hidden sm:block absolute right-2 md:right-4 top-1/2 transform -translate-y-1/2 bg-white/80 backdrop-blur-sm p-2 md:p-3 rounded-full shadow-lg hover:bg-white transition-all hover:scale-110"
              aria-label="Next slide"
            >
              <svg className="w-5 h-5 md:w-6 md:h-6 text-gray-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>

            {/* Dots Indicator */}
            <div className="flex justify-center gap-2 sm:gap-3 mt-8 sm:mt-12">
              {slides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`transition-all duration-300 rounded-full ${
                    index === currentSlide 
                      ? 'w-8 sm:w-12 h-2 sm:h-3 bg-gradient-to-r from-blue-600 to-indigo-600' 
                      : 'w-2 sm:w-3 h-2 sm:h-3 bg-white/50 hover:bg-white/80'
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Footer - UPDATED: Better Layout */}
      <footer className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Main Footer Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 sm:gap-12 mb-8 sm:mb-12">
            
            {/* Left: Logo KOMINFO */}
            <div className="flex flex-col items-center lg:items-start justify-center">
              <div className="relative w-40 h-40 sm:w-48 sm:h-48">
                <Image
                  src="/images/logo.png"
                  alt="Logo KOMINFO"
                  fill
                  className="object-contain logo-white"
                  priority
                />
              </div>
              
            </div>

            {/* Center: Tentang Sistem */}
            <div className="flex flex-col justify-center text-center lg:text-left">
              <h3 className="text-xl sm:text-2xl font-bold mb-4">Tentang Sistem</h3>
              <p className="text-blue-200 text-sm sm:text-base leading-relaxed">
                Sistem Manajemen Surat DISKOMINFO Kabupaten Kendal dirancang untuk mempermudah pengelolaan administrasi surat menyurat secara digital.
              </p>
            </div>

            {/* Right: Kontak */}
            <div className="flex flex-col justify-center text-center lg:text-left">
              <h3 className="text-xl sm:text-2xl font-bold mb-4">Kontak</h3>
              <ul className="space-y-3 text-blue-200 text-sm sm:text-base">
                <li className="flex items-center justify-center lg:justify-start gap-3">
                  <span className="text-xl">📧</span>
                  <span className="break-all">diskominfo@kendalkab.go.id</span>
                </li>
                <li className="flex items-center justify-center lg:justify-start gap-3">
                  <span className="text-xl">📞</span>
                  <span>(0294) 381 234</span>
                </li>
                <li className="flex items-center justify-center lg:justify-start gap-3">
                  <span className="text-xl">📍</span>
                  <span>Kendal, Jawa Tengah</span>
                </li>
              </ul>
            </div>

          </div>

          {/* Bottom Bar */}
          <div className="border-t border-blue-700 pt-8 text-center">
            <p className="text-blue-200 text-sm sm:text-base">
              &copy; 2026 DISKOMINFO Kabupaten Kendal. Hak Cipta Dilindungi.
            </p>
            <p className="text-blue-300 text-xs sm:text-sm mt-2">
              Sistem Surat v1.0 | Powered by Next.js
            </p>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>

      {/* Global CSS for White Logo Filter */}
      <style jsx global>{`
        .logo-white {
          filter: brightness(0) invert(1);
        }
      `}</style>
    </div>
  );
}