'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    const fetchUserRole = async () => {
      if (session?.user?.email) {
        const { data } = await supabase
          .from('users')
          .select('role')
          .eq('email', session.user.email)
          .single();
        
        setUserRole(data?.role);
      }
    };

    fetchUserRole();
  }, [session]);

  const menuItems = [
    { 
      href: '/dashboard', 
      label: 'Dashboard', 
      icon: '📊',
      description: 'Ringkasan data surat',
      roles: ['admin', 'administrator']
    },
    { 
      href: '/surat-masuk', 
      label: 'Surat Masuk', 
      icon: '📥',
      description: 'Kelola surat masuk',
      roles: ['admin', 'administrator']
    },
    { 
      href: '/surat-keluar', 
      label: 'Surat Keluar', 
      icon: '📤',
      description: 'Kelola surat keluar',
      roles: ['admin', 'administrator']
    },
    { 
      href: '/manajemen-akun', 
      label: 'Manajemen Akun', 
      icon: '👥',
      description: 'Kelola pengguna sistem',
      roles: ['administrator']
    },
  ];

  const filteredMenuItems = menuItems.filter(item => 
    item.roles.includes(userRole)
  );

  return (
    <aside className="w-64 bg-blue-800 flex flex-col">
      {/* Menu Area - Top section */}
      <div className="p-6">
        <nav className="space-y-2">
          {filteredMenuItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-700 text-white shadow-lg'
                    : 'text-blue-100 hover:bg-blue-700 hover:text-white'
                }`}
              >
                <span className="text-2xl shrink-0">
                  {item.icon}
                </span>
                
                <div className="flex-1">
                  <p className="font-medium">
                    {item.label}
                  </p>
                  <p className="text-xs text-blue-200 mt-0.5">
                    {item.description}
                  </p>
                </div>
                
                {isActive && (
                  <div className="w-1.5 h-8 bg-white rounded-full"></div>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Flexible Spacer */}
      <div className="flex-1"></div>

      {/* Bottom Section - Always at bottom */}
      <div className="p-6 space-y-4 border-t border-blue-700">
        {/* Role Badge */}
        {userRole && (
          <div className="bg-blue-900 rounded-lg p-3 text-center">
            {userRole === 'administrator' ? (
              <div>
                <span className="text-yellow-400 text-2xl">👑</span>
                <p className="text-white font-medium text-sm mt-1">Administrator</p>
                <p className="text-blue-200 text-xs mt-0.5">Akses Penuh</p>
              </div>
            ) : (
              <div>
                <span className="text-blue-300 text-2xl">👤</span>
                <p className="text-white font-medium text-sm mt-1">Admin</p>
                <p className="text-blue-200 text-xs mt-0.5">Akses Terbatas</p>
              </div>
            )}
          </div>
        )}

        {/* System Info */}
        <div className="text-blue-200 text-xs text-center">
          <p className="font-medium">Sistem Surat v1.0</p>
          <p className="mt-1">DISKOMINFO Kendal</p>
        </div>
      </div>
    </aside>
  );
}