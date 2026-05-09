"use client";

import { useEffect, useState, useRef } from "react";
import { cn } from "@/lib/utils";

export function CustomCursor() {
  const [isHovering, setIsHovering] = useState(false);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>(null);
  const mousePos = useRef({ x: 0, y: 0 });
  const currentPos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
      
      const target = e.target as HTMLElement;
      const interactive = !!target.closest("button, a, [data-magnetic]");
      
      // Optimization: Only trigger React state update if hover status actually changes
      setIsHovering(prev => {
        if (prev !== interactive) return interactive;
        return prev;
      });
    };

    const animate = () => {
      // Smooth interpolation for the ring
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

    window.addEventListener("mousemove", onMouseMove);
    requestRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999] mix-blend-difference hidden md:block">
      <div
        ref={ringRef}
        className={cn(
          "absolute top-0 left-0 w-10 h-10 -ml-5 -mt-5 rounded-full border border-white transition-all duration-300 ease-out",
          isHovering ? "scale-[1.8] border-accent opacity-50" : "scale-100 border-white"
        )}
      >
        {isHovering && <div className="absolute inset-0 rounded-full border border-accent animate-ping opacity-20" />}
      </div>
      <div
        ref={dotRef}
        className={cn(
          "absolute top-0 left-0 w-1.5 h-1.5 -ml-0.75 -mt-0.75 bg-white rounded-full transition-transform duration-150",
          isHovering ? "scale-0" : "scale-100"
        )}
      />
    </div>
  );
}
