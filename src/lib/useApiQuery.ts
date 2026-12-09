import { useEffect, useRef, useState } from 'react';
import {
  api,
  getApiCacheKey,
  getCachedApiData,
  subscribeToApiCache,
} from './api';

interface ApiQueryOptions<T> {
  enabled?: boolean;
  auth?: boolean;
  refreshKey?: string | number;
  select?: (data: unknown) => T;
  onError?: (error: unknown) => void;
}

interface ApiQueryState<T> {
  cacheKey: string;
  data: T | undefined;
  isLoading: boolean;
}

function identity<T>(data: unknown): T {
  return data as T;
}

export function useApiQuery<T>(
  path: string,
  {
    enabled = true,
    auth = true,
    refreshKey,
    select = identity<T>,
    onError,
  }: ApiQueryOptions<T> = {}
) {
  const cacheKey = getApiCacheKey(path, auth);
  const cachedData = enabled
    ? getCachedApiData<unknown>(path, { auth })
    : undefined;
  const initialData =
    cachedData === undefined ? undefined : select(cachedData);
  const [queryState, setQueryState] = useState<ApiQueryState<T>>(() => ({
    cacheKey,
    data: initialData,
    isLoading: enabled && initialData === undefined,
  }));
  const currentState =
    queryState.cacheKey === cacheKey
      ? queryState
      : {
          cacheKey,
          data: initialData,
          isLoading: enabled && initialData === undefined,
        };
  const dataRef = useRef(currentState.data);
  dataRef.current = enabled ? currentState.data : undefined;
  const stateKeyRef = useRef(cacheKey);
  stateKeyRef.current = queryState.cacheKey;
  const selectRef = useRef(select);
  selectRef.current = select;
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  useEffect(() => {
    let active = true;
    const cached = enabled
      ? getCachedApiData<unknown>(path, { auth })
      : undefined;
    const retainedData =
      enabled && stateKeyRef.current === cacheKey ? dataRef.current : undefined;
    const data =
      cached === undefined ? retainedData : selectRef.current(cached);

    dataRef.current = data;
    setQueryState({
      cacheKey,
      data,
      isLoading: enabled && data === undefined,
    });

    if (!enabled) return;

    const refresh = () => {
      void api
        .get<unknown>(path, { auth })
        .then((response) => {
          if (!active) return;
          const nextData = selectRef.current(response);
          dataRef.current = nextData;
          setQueryState({
            cacheKey,
            data: nextData,
            isLoading: false,
          });
        })
        .catch((error: unknown) => {
          if (!active) return;
          if (dataRef.current === undefined) {
            onErrorRef.current?.(error);
            setQueryState((previous) =>
              previous.cacheKey === cacheKey
                ? { ...previous, isLoading: false }
                : previous
            );
          } else {
            console.warn('Gagal memperbarui data API di latar belakang.', error);
          }
        });
    };

    const unsubscribe = subscribeToApiCache(
      path,
      (updatedData) => {
        if (updatedData === undefined) {
          refresh();
          return;
        }

        const nextData = selectRef.current(updatedData);
        dataRef.current = nextData;
        setQueryState({
          cacheKey,
          data: nextData,
          isLoading: false,
        });
      },
      { auth }
    );

    refresh();

    return () => {
      active = false;
      unsubscribe();
    };
  }, [auth, cacheKey, enabled, path, refreshKey]);

  return {
    data: enabled ? currentState.data : undefined,
    isLoading: enabled && currentState.isLoading,
  };
}
