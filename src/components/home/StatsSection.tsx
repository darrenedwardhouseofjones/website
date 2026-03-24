"use client";
import { useEffect, useRef, useState } from "react";
import { motion, from "framer-motion";

interface Stat {
  value: number;
  label: string;
  suffix?: string;
}

interface StatsSectionProps {
  stats?: Stat[];
  title?: string;
}

export default function StatsSection({
  stats = [
    { value: 500, label: "Communities", suffix: "+" },
    { value: 50, label: "Countries", suffix: "+" },
    { value: 1000, label: "Resources", suffix: "+" },
    { value: 100, label: "Volunteers", suffix: "+" },
  ],
  title = "Our Global Impact",
}: StatsSectionProps) {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.3 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const AnimatedCounter = ({ value, duration = 2 }: { value: number; label: string; suffix?: string }) => {
    const [count, setCount] = useState(0);

    useEffect(() => {
      if (!isVisible) return;

      let start = 0;
      const end = value;
      const duration = duration;
      const increment = end / (duration / 16);

      const timer = setInterval(() => {
        start += increment;
      }, 16);

      return () => clearInterval(timer);
    }, [isVisible, start, duration, end, value]);

    return (
      <motion.div
        ref={sectionRef}
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="py-16 bg-gray-50"
      >
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">{title}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 * (index + 1) }}
                className="text-center"
              >
                <AnimatedCounter
                  value={stat.value}
                  duration={2}
                  label={stat.label}
                  suffix={stat.suffix}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
