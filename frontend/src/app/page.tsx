'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export default function Home() {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (token && !user?.estudioId) {
      logout();
      router.push('/login');
      return;
    }
    router.push(token ? '/dashboard' : '/login');
  }, [router, user, logout]);
  return null;
}
