'use client';

import { useState, useEffect } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';
import Image from 'next/image';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (status === 'authenticated') {
      console.log('Already authenticated, redirecting...');
      window.location.href = '/dashboard';
    }
  }, [status]);

  // Check for timeout reason
  useEffect(() => {
    const reason = searchParams.get('reason');
    if (reason === 'timeout') {
      toast.error('Sesi Anda telah berakhir karena tidak aktif. Silakan login kembali.', {
        duration: 5000,
      });
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log('Attempting login...');
      
      const result = await signIn('credentials', {
        redirect: false,
        email: formData.email,
        password: formData.password,
      });

      console.log('Login result:', result);

      if (result?.error) {
        console.error('Login failed:', result.error);
        toast.error(result.error, {
          duration: 3000,
        });
        setLoading(false);
      } else if (result?.ok) {
        console.log('Login successful!');
        
        // Show success toast
        toast.success('Login berhasil! Mengalihkan ke dashboard...', {
          duration: 2000,
          position: 'top-center',
        });
        
        // Redirect after toast is visible
        setTimeout(() => {
          console.log('Redirecting to dashboard...');
          window.location.href = '/dashboard';
        }, 2000);
      } else {
        console.error('Unknown login result:', result);
        toast.error('Terjadi kesalahan saat login');
        setLoading(false);
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Terjadi kesalahan saat login');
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

  // Show loading if checking session
  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat...</p>
        </div>
      </div>
    );
  }

  // Don't show login form if already authenticated
  if (status === 'authenticated') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Mengalihkan ke dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Toast Container */}
      <Toaster 
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#363636',
            color: '#fff',
            padding: '16px',
            borderRadius: '10px',
            fontSize: '14px',
          },
          success: {
            duration: 2000,
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            duration: 3000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />

      {/* Navbar - SAME AS LANDING PAGE */}
      <nav className="bg-gradient-to-r from-blue-900 to-indigo-900 shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 sm:h-20">
            {/* Logo - White */}
            <Link href="/" className="flex items-center gap-2 sm:gap-3 hover:opacity-80 transition">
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
            </Link>

            {/* Back Button - White */}
            <Link
              href="/"
              className="bg-white text-blue-900 px-4 sm:px-6 py-2 sm:py-3 rounded-lg hover:bg-blue-50 hover:shadow-xl transition-all duration-300 font-semibold flex items-center gap-1 sm:gap-2 text-sm sm:text-base transform hover:scale-105"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
              <span className="hidden sm:inline">Kembali</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        
        {/* Background Animations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 sm:-top-40 -right-20 sm:-right-40 w-40 h-40 sm:w-80 sm:h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute -bottom-20 sm:-bottom-40 -left-20 sm:-left-40 w-40 h-40 sm:w-80 sm:h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-40 h-40 sm:w-80 sm:h-80 bg-indigo-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>

          {/* Floating Icons */}
          <div className="absolute top-20 left-10 animate-float hidden lg:block">
            <span className="text-6xl opacity-20">✈️</span>
          </div>
          <div className="absolute top-40 right-20 animate-float animation-delay-1000 hidden lg:block">
            <span className="text-5xl opacity-20">🌍</span>
          </div>
          <div className="absolute bottom-32 left-1/4 animate-float animation-delay-2000 hidden lg:block">
            <span className="text-7xl opacity-20">✈️</span>
          </div>
          <div className="absolute bottom-20 right-1/3 animate-float animation-delay-3000 hidden lg:block">
            <span className="text-6xl opacity-20">🌍</span>
          </div>
          <div className="absolute top-1/3 right-10 animate-float animation-delay-4000 hidden lg:block">
            <span className="text-5xl opacity-20">✈️</span>
          </div>
        </div>

        {/* Login Card */}
        <div className="relative min-h-full flex items-center justify-center px-4 py-8 sm:py-12">
          <div className="relative w-full max-w-md animate-float-card">
            <div className="bg-white/90 backdrop-blur-lg rounded-2xl sm:rounded-3xl shadow-2xl p-6 sm:p-8 lg:p-10 border border-white/20">
              
              {/* Header */}
              <div className="text-center mb-6 sm:mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl sm:rounded-2xl shadow-lg mb-3 sm:mb-4 animate-bounce-slow">
                  <span className="text-3xl sm:text-4xl">🌐</span>
                </div>
                
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-1 sm:mb-2">
                  Welcome! Selamat Datang!
                </h1>
                <p className="text-sm sm:text-base text-gray-600 font-medium">
                  Sistem Manajemen Surat
                </p>
                
                {/* Icons */}
                <div className="flex justify-center gap-2 sm:gap-3 mt-3 sm:mt-4">
                  <span className="text-xl sm:text-2xl animate-bounce-slow">✈️</span>
                  <span className="text-xl sm:text-2xl animate-bounce-slow animation-delay-200">🌍</span>
                  <span className="text-xl sm:text-2xl animate-bounce-slow animation-delay-400">📚</span>
                  <span className="text-xl sm:text-2xl animate-bounce-slow animation-delay-600">🌏</span>
                  <span className="text-xl sm:text-2xl animate-bounce-slow animation-delay-800">🛬</span>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                
                {/* Email */}
                <div>
                  <label htmlFor="email" className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                    <span>📧</span>
                    <span>Email</span>
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    className="w-full px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base border-2 border-gray-200 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 outline-none bg-gray-50 focus:bg-white"
                    placeholder="Masukkan email Anda"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>

                {/* Password */}
                <div>
                  <label htmlFor="password" className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                    <span>🔒</span>
                    <span>Password</span>
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      className="w-full px-3 sm:px-4 py-2.5 sm:py-3 pr-12 text-sm sm:text-base border-2 border-gray-200 rounded-lg sm:rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 outline-none bg-gray-50 focus:bg-white"
                      placeholder="Masukkan password Anda"
                      value={formData.password}
                      onChange={handleChange}
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors p-1"
                      tabIndex="-1"
                    >
                      {showPassword ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                        </svg>
                      ) : (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"></path>
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                {/* Remember Me */}
                <div className="flex items-center">
                  <input
                    id="remember"
                    type="checkbox"
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="remember" className="ml-2 text-xs sm:text-sm text-gray-600">
                    Ingat Saya
                  </label>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 sm:py-3.5 px-4 rounded-lg sm:rounded-xl hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-sm sm:text-base"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 sm:mr-3 h-4 w-4 sm:h-5 sm:w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Memproses...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4 sm:w-5 sm:h-5 mr-1.5 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"></path>
                      </svg>
                      Masuk
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>

      {/* Footer - SAME AS LANDING PAGE */}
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

        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }

        @keyframes float-card {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }

        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
        }

        .animate-blob {
          animation: blob 7s infinite;
        }

        .animate-float {
          animation: float 6s ease-in-out infinite;
        }

        .animate-float-card {
          animation: float-card 4s ease-in-out infinite;
        }

        .animate-bounce-slow {
          animation: bounce-slow 2s ease-in-out infinite;
        }

        .animation-delay-200 { animation-delay: 0.2s; }
        .animation-delay-400 { animation-delay: 0.4s; }
        .animation-delay-600 { animation-delay: 0.6s; }
        .animation-delay-800 { animation-delay: 0.8s; }
        .animation-delay-1000 { animation-delay: 1s; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-3000 { animation-delay: 3s; }
        .animation-delay-4000 { animation-delay: 4s; }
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