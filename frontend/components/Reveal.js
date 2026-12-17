
"use client";

import { useEffect, useRef, useState } from "react";

export default function Reveal({
  children,
  delay = 0,
  className = "",
  animation = "up",
}) {
  const elementRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
      {
        threshold: 0.15,
      }
    );

    const element = elementRef.current;

    if (element) {
      observer.observe(element);
    }

    return () => {
      if (element) {
        observer.unobserve(element);
      }
      observer.disconnect();
    };
  }, []);

  const animations = {
    up: visible
      ? "opacity-100 translate-y-0"
      : "opacity-0 translate-y-12",

    down: visible
      ? "opacity-100 translate-y-0"
      : "opacity-0 -translate-y-12",

    pop: visible
      ? "opacity-100 scale-100"
      : "opacity-0 scale-90",

    left: visible
      ? "opacity-100 translate-x-0"
      : "opacity-0 -translate-x-12",

    right: visible
      ? "opacity-100 translate-x-0"
      : "opacity-0 translate-x-12",
  };

  return (
    <div
      ref={elementRef}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transform transition-all duration-700 ease-out ${animations[animation]} ${className}`}
    >
      {children}
    </div>
  );
}
