'use client';

import { signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Image from 'next/image';

export default function Navbar() {
  const { data: session } = useSession();
  const router = useRouter();
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = async () => {
    await signOut({ redirect: false });
    router.push('/login');
  };

  const getInitials = (name) => {
    if (!name) return 'A';
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <>
      <nav className="bg-white shadow-md px-6 py-4 sticky top-0 z-50">
        <div className="flex justify-between items-center">
          
          <div className="flex items-center gap-4">
            {/* Logo - UPDATED: Real Logo Image (Blue) */}
            <div className="relative w-12 h-12">
              <Image
                src="/images/logo.png"
                alt="Logo KOMINFO"
                fill
                className="object-contain"
                priority
              />
            </div>
            
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                DISKOMINFO Kabupaten Kendal
              </h1>
              <p className="text-sm text-gray-600">
                Sistem Manajemen Surat
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-100 transition"
              >
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                  {getInitials(session?.user?.name)}
                </div>
                
                <div className="text-left hidden md:block">
                  <p className="text-sm font-medium text-gray-800">
                    {session?.user?.name || 'Admin'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {session?.user?.email}
                  </p>
                </div>
                
                <svg 
                  className={`w-4 h-4 text-gray-600 transition-transform ${showDropdown ? 'rotate-180' : ''}`}
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {showDropdown && (
                <>
                  <div 
                    className="fixed inset-0 z-10"
                    onClick={() => setShowDropdown(false)}
                  ></div>
                  
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-20">
                    
                    <div className="px-4 py-3 border-b border-gray-200 md:hidden">
                      <p className="text-sm font-medium text-gray-800">
                        {session?.user?.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {session?.user?.email}
                      </p>
                    </div>

                    <button
                      onClick={handleLogout}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                    >
                      <span>🚪</span>
                      Keluar
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}