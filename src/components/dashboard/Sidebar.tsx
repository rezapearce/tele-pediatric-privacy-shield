'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  Shield, 
  Home, 
  Users, 
  FileText, 
  Settings, 
  CreditCard,
  Activity,
  Lock
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/dashboard/provider', icon: Home },
  { name: 'Shielded Payments', href: '/dashboard/provider', icon: Shield },
  { name: 'Patients', href: '/dashboard/patients', icon: Users },
  { name: 'Transactions', href: '/dashboard/transactions', icon: CreditCard },
  { name: 'Activity', href: '/dashboard/activity', icon: Activity },
  { name: 'Compliance', href: '/dashboard/compliance', icon: FileText },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-64 bg-white shadow-lg">
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
            <Shield className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Tele-Pediatric</h2>
            <p className="text-xs text-gray-500">Privacy Shield</p>
          </div>
        </div>
      </div>

      <nav className="mt-6">
        <div className="px-3">
          <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Main Menu
          </p>
          <div className="mt-3 space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    'group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors',
                    isActive
                      ? 'bg-gradient-to-r from-blue-50 to-purple-50 text-blue-700 border-r-2 border-blue-600'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  )}
                >
                  <item.icon
                    className={cn(
                      'mr-3 h-5 w-5 flex-shrink-0',
                      isActive ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-500'
                    )}
                  />
                  {item.name}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="mt-8 px-3">
          <p className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Security
          </p>
          <div className="mt-3 space-y-1">
            <div className="group flex items-center px-3 py-2 text-sm font-medium rounded-md text-gray-700">
              <Lock className="mr-3 h-5 w-5 flex-shrink-0 text-green-500" />
              <span>End-to-End Encrypted</span>
            </div>
            <div className="group flex items-center px-3 py-2 text-sm font-medium rounded-md text-gray-700">
              <Shield className="mr-3 h-5 w-5 flex-shrink-0 text-purple-500" />
              <span>ZK Privacy Enabled</span>
            </div>
          </div>
        </div>
      </nav>

      <div className="absolute bottom-0 w-64 p-6">
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-semibold text-gray-900">Privacy Protected</span>
          </div>
          <p className="text-xs text-gray-600">
            All patient data and financial transactions are protected with zero-knowledge proofs.
          </p>
        </div>
      </div>
    </div>
  );
}
