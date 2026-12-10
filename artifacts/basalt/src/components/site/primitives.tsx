import { type ComponentProps, type ReactNode } from 'react';
import { Link } from 'wouter';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

export function Arrow({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      className={cn('btn-arrow h-[1em] w-[1em] shrink-0', className)}
    >
      <path
        d="M1.5 8h12.2M8.8 3.1 13.7 8l-4.9 4.9"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function DiagonalArrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden className={cn('h-4 w-4', className)}>
      <path d="M4.5 11.5 11.4 4.6M5.4 4.5h6.1v6.1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
    </svg>
  );
}

type Variant = 'primary' | 'primary-sm' | 'outline' | 'light';

const variantClass: Record<Variant, string> = {
  primary: 'btn btn-primary',
  'primary-sm': 'btn btn-primary-sm',
  outline: 'btn btn-outline',
  light: 'btn btn-light',
};

/** A pill link. Internal routes use the router; others are plain anchors. */
export function ButtonLink({
  href,
  variant = 'primary',
  arrow = true,
  className,
  children,
  ...rest
}: {
  href: string;
  variant?: Variant;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
} & Omit<ComponentProps<'a'>, 'href' | 'className' | 'children'>) {
  const cls = cn(variantClass[variant], className);
  const content = (
    <>
      <span>{children}</span>
      {arrow && <Arrow />}
    </>
  );
  const external = /^(https?:|mailto:|tel:)/.test(href);
  if (external) {
    return (
      <a href={href} className={cls} {...rest}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {content}
    </Link>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('eyebrow text-gray-60', className)}>{children}</p>;
}

/** Fades and lifts content in as it scrolls into view. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 24,
  as = 'div',
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: 'div' | 'li' | 'section' | 'article';
}) {
  const reduced = useReducedMotion();
  const Comp = motion[as];
  if (reduced) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1], delay }}
    >
      {children}
    </Comp>
  );
}

/** Small hexagon glyph, used for role markers and bullets. */
export function HexGlyph({ className, filled = false }: { className?: string; filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn('h-4 w-4', className)}>
      <path
        d="M7 3.5h10l5 8.5-5 8.5H7L2 12z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
