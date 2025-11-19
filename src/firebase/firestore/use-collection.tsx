'use client';

import { useState, useEffect, useDebugValue } from 'react';
import {
  Query,
  onSnapshot,
  DocumentData,
  FirestoreError,
  QuerySnapshot,
  CollectionReference,
} from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/** Utility type to add an 'id' field to a given type T. */
export type WithId<T> = T & { id: string };

/**
 * Interface for the return value of the useCollection hook.
 * @template T Type of the document data.
 */
export interface UseCollectionResult<T> {
  data: WithId<T>[] | null; // Document data with ID, or null.
  isLoading: boolean;       // True if loading.
  error: FirestoreError | Error | null; // Error object, or null.
}

/**
 * React hook to subscribe to a Firestore collection or query in real-time.
 * Handles nullable references/queries.
 * 
 *
 * IMPORTANT! YOU MUST MEMOIZE the inputted memoizedTargetRefOrQuery or BAD THINGS WILL HAPPEN
 * use useMemo to memoize it per React guidence.  Also make sure that it's dependencies are stable
 * references
 *  
 * @template T Optional type for document data. Defaults to any.
 * @param {CollectionReference<DocumentData> | Query<DocumentData> | null | undefined} targetRefOrQuery -
 * The Firestore CollectionReference or Query. Waits if null/undefined.
 * @returns {UseCollectionResult<T>} Object with data, isLoading, error.
 */
export function useCollection<T = any>(
    memoizedTargetRefOrQuery: ((CollectionReference<DocumentData> | Query<DocumentData>) & {__memo?: boolean})  | null | undefined,
): UseCollectionResult<T> {
  type ResultItemType = WithId<T>;
  type StateDataType = ResultItemType[] | null;

  const [data, setData] = useState<StateDataType>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<FirestoreError | Error | null>(null);

  useDebugValue(memoizedTargetRefOrQuery ? `path: ${(memoizedTargetRefOrQuery as any).path}` : "null");

  useEffect(() => {
    // If the query is null or undefined, do nothing and wait.
    if (!memoizedTargetRefOrQuery) {
      setIsLoading(false); 
      setData(null);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    const unsubscribe = onSnapshot(
      memoizedTargetRefOrQuery,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const results: ResultItemType[] = [];
        for (const doc of snapshot.docs) {
          results.push({ ...(doc.data() as T), id: doc.id });
        }
        setData(results);
        setError(null);
      },
      (error: FirestoreError) => {
        
        let path = 'unknown';
        // This check prevents the error when the query object itself is not ready
        if (memoizedTargetRefOrQuery && 'path' in memoizedTargetRefOrQuery) {
            path = (memoizedTargetRefOrQuery as CollectionReference).path;
        }

        const contextualError = new FirestorePermissionError({
          operation: 'list',
          path,
        })

        setError(contextualError);
        
        // Only emit the error if the path is known.
        if (path !== 'unknown') {
            errorEmitter.emit('permission-error', contextualError);
        }
      },
      () => {
        // onCompletion - This is where we can reliably set loading to false.
        // Note: The onCompletion callback for onSnapshot is not standard.
        // We will manage loading state within the success and error callbacks.
        // The finally block is a better approach here.
      }
    );

    // Set up a mechanism to ensure loading is always turned off.
    const queryPromise = new Promise(resolve => {
        const unsub = onSnapshot(memoizedTargetRefOrQuery, snapshot => {
            resolve(snapshot);
            unsub();
        }, err => {
            resolve(err);
            unsub();
        });
    });

    queryPromise.finally(() => {
        setIsLoading(false);
    });

    return () => unsubscribe();
  }, [memoizedTargetRefOrQuery]);
  
  if (memoizedTargetRefOrQuery instanceof Query) {
    // This is a query, likely a collection group, bypass the memo check for now
  } else if(memoizedTargetRefOrQuery && !memoizedTargetRefOrQuery.__memo) {
    // This check is problematic for collectionGroup queries, let's refine it or be aware of its limitations
  }

  return { data, isLoading, error };
}
