import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { User } from '@/features/auth/types';

export function useCapaActors(): User[] {
  const [actors, setActors] = useState<User[]>([]);

  useEffect(() => {
    let cancelled = false;

    api
      .get<User[]>('/users?role=AKTOR_CAPA')
      .then((data) => {
        if (!cancelled) setActors(data);
      })
      .catch(() => {
        // Daftar eksekutor hanya membantu delegasi; abaikan jika gagal dimuat.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return actors;
}
