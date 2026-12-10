import { Link } from 'wouter';
import { motion, useReducedMotion } from 'framer-motion';
import { routes } from '@/content/site';
import { CausewayFilm } from '@/components/causeway/CausewayFilm';
import { ButtonLink } from '@/components/site/primitives';

const ease = [0.2, 0.8, 0.2, 1] as const;

export function Hero() {
  const reduced = useReducedMotion();
  const enter = (delay: number, y = 28) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, y },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.9, ease, delay },
        };

  return (
    <section aria-labelledby="hero-title" className="pt-10 md:pt-[4.75rem]">
      <div className="container-x text-center">
        <motion.h1 id="hero-title" className="type-display mx-auto max-w-[74rem]" {...enter(0.05)}>
          Cyber security for the way attacks happen now.
        </motion.h1>
        <motion.p className="text-xl-body mx-auto mt-6 max-w-[50rem] text-gray-60" {...enter(0.15, 20)}>
          AI is changing how attackers find weaknesses and impersonate people you trust. Basalt tests where you are
          exposed and stays with your team until the fixes hold.
        </motion.p>
        <motion.div className="mt-8" {...enter(0.25, 16)}>
          <ButtonLink href={routes.contact}>Speak to a consultant</ButtonLink>
        </motion.div>
      </div>

      <motion.div
        className="container-x mt-12 md:mt-[5.5rem]"
        {...(reduced
          ? {}
          : {
              initial: { opacity: 0, y: 48, scale: 0.985 },
              animate: { opacity: 1, y: 0, scale: 1 },
              transition: { duration: 1.1, ease, delay: 0.35 },
            })}
      >
        <div className="media-frame">
          <div className="media-frame-ring">
            <div className="media-frame-inner">
              <CausewayFilm className="aspect-[4/5] md:aspect-[16/9]" />
            </div>
          </div>
        </div>
      </motion.div>

      <div className="container-x mt-10 text-center md:mt-12">
        <p className="type-h4">From small businesses to government departments.</p>
        <p className="mt-2 text-gray-60">
          Start with one exposed service or appoint a named team for an ongoing programme.
        </p>
        <p className="mt-4 flex items-center justify-center gap-3 text-sm text-gray-60">
          <Link href={routes.fieldNote} className="link-underline">
            Read a threat briefing
          </Link>
          <span aria-hidden>/</span>
          <Link href={routes.team} className="link-underline">
            Meet the team
          </Link>
        </p>
      </div>
    </section>
  );
}
