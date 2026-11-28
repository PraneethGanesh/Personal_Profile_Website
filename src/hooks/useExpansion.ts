import { useState } from 'react';

export function useExpansion<T>() {
  const [expanded, setExpanded] = useState<ReadonlySet<T>>(new Set());
  const toggle = (id: T) => setExpanded(current => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  return { expanded, toggle };
}
