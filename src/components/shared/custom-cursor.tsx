"use client";

import { useEffect, useState, useRef } from "react";
import { cn } from "@/lib/utils";

export function CustomCursor() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [magneticPos, setMagneticPos] = useState({ x: 0, y: 0, active: false });
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const interactive = target.closest("button, a, [data-magnetic]");

      if (interactive) {
        const rect = interactive.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        // Calculate magnetism
        const dist = Math.sqrt((e.clientX - centerX) ** 2 + (e.clientY - centerY) ** 2);
        if (dist < 80) {
          setMagneticPos({ x: centerX, y: centerY, active: true });
          setIsHovering(true);
        } else {
          setMagneticPos({ x: 0, y: 0, active: false });
          setIsHovering(false);
        }
      } else {
        setMagneticPos({ x: 0, y: 0, active: false });
        setIsHovering(false);
      }

      setPosition({ x: e.clientX, y: e.clientY });
      
      const x = magneticPos.active ? magneticPos.x : e.clientX;
      const y = magneticPos.active ? magneticPos.y : e.clientY;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
      
      if (ringRef.current) {
        ringRef.current.animate(
          { transform: `translate3d(${x}px, ${y}px, 0)` },
          { duration: magneticPos.active ? 150 : 400, fill: "forwards" }
        );
      }
    };

    window.addEventListener("mousemove", onMouseMove);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, [magneticPos.active, magneticPos.x, magneticPos.y]);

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
