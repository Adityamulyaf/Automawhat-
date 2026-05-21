import { useState, useCallback, useRef } from 'react';
import type { CanvasTransform } from '../types/editor';

export function useCanvasInteraction() {
  const [transform, setTransform] = useState<CanvasTransform>({ x: 0, y: 0, scale: 1 });
  const isPanning = useRef(false);
  const lastPan = useRef({ x: 0, y: 0 });

  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setTransform((t) => ({ ...t, scale: Math.max(0.2, Math.min(4, t.scale * delta)) }));
  }, []);

  const onCanvasMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 1 || e.altKey) {
      isPanning.current = true;
      lastPan.current = { x: e.clientX, y: e.clientY };
      e.preventDefault();
    }
  }, []);

  const onCanvasMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning.current) return;
    const dx = e.clientX - lastPan.current.x;
    const dy = e.clientY - lastPan.current.y;
    lastPan.current = { x: e.clientX, y: e.clientY };
    setTransform((t) => ({ ...t, x: t.x + dx, y: t.y + dy }));
  }, []);

  const onCanvasMouseUp = useCallback(() => {
    isPanning.current = false;
  }, []);

  const resetTransform = useCallback(() => {
    setTransform({ x: 0, y: 0, scale: 1 });
  }, []);

  const svgPoint = useCallback(
    (clientX: number, clientY: number, svgRect: DOMRect): { x: number; y: number } => ({
      x: (clientX - svgRect.left - transform.x) / transform.scale,
      y: (clientY - svgRect.top - transform.y) / transform.scale,
    }),
    [transform],
  );

  return { transform, onWheel, onCanvasMouseDown, onCanvasMouseMove, onCanvasMouseUp, resetTransform, svgPoint };
}
