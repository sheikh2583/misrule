import { useSyncExternalStore } from 'react';

const query = matchMedia('(max-width: 620px)');
/** True on phones, so drawings can be laid out again and keep their text readable. */
export const useNarrow = () => useSyncExternalStore(
  on => { query.addEventListener('change', on); return () => query.removeEventListener('change', on); },
  () => query.matches,
);
