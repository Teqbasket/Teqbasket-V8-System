"use client";

import { useEffect, useState, useRef } from "react";
import { cn } from "@/lib/utils";

export function CustomCursor() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
      
      if (ringRef.current) {
        ringRef.current.animate(
          { transform: `translate3d(${e.clientX}px, ${e.clientY}px, 0)` },
          { duration: 400, fill: "forwards" }
        );
      }
    };

    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === "BUTTON" ||
        target.tagName === "A" ||
        target.closest("button") ||
        target.closest("a") ||
        target.classList.contains("interactive")
      ) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseover", onMouseOver);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseover", onMouseOver);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999] mix-blend-difference hidden md:block">
      <div
        ref={ringRef}
        className={cn(
          "absolute top-0 left-0 w-10 h-10 -ml-5 -mt-5 rounded-full border border-white transition-transform duration-300 ease-out",
          isHovering ? "scale-150 border-accent" : "scale-100 border-white"
        )}
      />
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
