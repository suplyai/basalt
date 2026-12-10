import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { cn } from '@/lib/utils';

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const color = useTransform(progress, range, ['#cac6c3', '#070707']);
  return (
    <>
      <motion.span style={{ color }}>{children}</motion.span>{' '}
    </>
  );
}

/** Large statement text whose words darken one by one as it scrolls through view. */
export function ScrollFillText({
  text,
  className,
  as = 'p',
}: {
  text: string;
  className?: string;
  as?: 'p' | 'h2';
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'end 0.5'] });
  const words = text.split(' ');
  const Tag = as;

  if (reduced) return <Tag className={className}>{text}</Tag>;

  return (
    <Tag ref={ref} className={cn(className)}>
      {words.map((w, i) => (
        <Word key={`${w}-${i}`} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
          {w}
        </Word>
      ))}
    </Tag>
  );
}
