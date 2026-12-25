import { useEffect, useState } from 'react';

export type PageId = '' | 'check' | 'play' | 'class' | 'evidence';
const read = () => {
  const [path, query] = location.hash.replace(/^#\/?/, '').split('?');
  return { page: path as PageId, params: new URLSearchParams(query) };
};

export function useRoute() {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo(0, 0); };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return route;
}

export function go(page: PageId, params: Record<string, string> = {}) {
  const q = new URLSearchParams(params).toString();
  location.hash = `#/${page}${q ? `?${q}` : ''}`;
}
