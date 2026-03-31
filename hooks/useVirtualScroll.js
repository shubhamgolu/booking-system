import { useCallback, useRef, useState, useEffect } from 'react';

export function useVirtualScroll(itemHeight, itemsCount, containerHeight) {
  const [visibleRange, setVisibleRange] = useState({ start: 0, end: 20 });
  const containerRef = useRef(null);
  
  const calculateVisibleRange = useCallback(() => {
    if (!containerRef.current) return;
    
    const scrollTop = containerRef.current.scrollTop;
    const start = Math.floor(scrollTop / itemHeight);
    const end = Math.min(
      Math.ceil((scrollTop + containerHeight) / itemHeight),
      itemsCount
    );
    
    setVisibleRange({ start, end });
  }, [itemHeight, itemsCount, containerHeight]);
  
  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener('scroll', calculateVisibleRange);
      calculateVisibleRange();
      
      return () => container.removeEventListener('scroll', calculateVisibleRange);
    }
  }, [calculateVisibleRange]);
  
  const totalHeight = itemsCount * itemHeight;
  const offsetY = visibleRange.start * itemHeight;
  
  return {
    containerRef,
    visibleRange,
    totalHeight,
    offsetY,
  };
}