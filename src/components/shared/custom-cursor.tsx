"use client";

import { useEffect, useState, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * @fileOverview High-Performance GPU-Accelerated Custom Cursor
 */
export function CustomCursor() {
  const [isHovering, setIsHovering] = useState(false);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>(null);
  const mousePos = useRef({ x: -100, y: -100 });
  const currentPos = useRef({ x: -100, y: -100 });

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
      
      const target = e.target as HTMLElement;
      const interactive = !!target.closest("button, a, [data-magnetic], [role='button']");
      
      setIsHovering(prev => {
        if (prev !== interactive) return interactive;
        return prev;
      });
    };

    const animate = () => {
      // Smoother interpolation with translate3d
      currentPos.current.x += (mousePos.current.x - currentPos.current.x) * 0.2;
      currentPos.current.y += (mousePos.current.y - currentPos.current.y) * 0.2;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mousePos.current.x}px, ${mousePos.current.y}px, 0)`;
      }
      
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${currentPos.current.x}px, ${currentPos.current.y}px, 0)`;
      }

      requestRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    requestRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999] mix-blend-difference hidden md:block overflow-hidden">
      <div
        ref={ringRef}
        className={cn(
          "absolute top-0 left-0 w-8 h-8 -ml-4 -mt-4 rounded-full border border-white transition-all duration-500 ease-out will-change-transform",
          isHovering ? "scale-[2] border-accent opacity-50" : "scale-100 border-white opacity-80"
        )}
      />
      <div
        ref={dotRef}
        className={cn(
          "absolute top-0 left-0 w-1 h-1 -ml-0.5 -mt-0.5 bg-white rounded-full will-change-transform",
          isHovering ? "scale-0" : "scale-100"
        )}
      />
    </div>
  );
}
