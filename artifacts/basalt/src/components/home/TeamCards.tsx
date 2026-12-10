import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { CausewayArt, type ArtVariant } from '@/components/causeway/CausewayArt';
import { Reveal } from '@/components/site/primitives';
import type { PaletteName } from '@/lib/causeway';
import { cn } from '@/lib/utils';

export const roles: {
  title: string;
  line: string;
  detail: string;
  art: { variant: ArtVariant; palette: PaletteName; seed: number; highlights: number };
}[] = [
  {
    title: 'Engagement lead',
    line: 'Signs the advice and defends it in the boardroom.',
    detail:
      'Scopes the work with you, agrees what a good outcome looks like and briefs your leadership. Their name is on every report.',
    art: { variant: 'organ', palette: 'dark', seed: 3, highlights: 1 },
  },
  {
    title: 'Technical practitioner',
    line: 'Owns the evidence and the retest.',
    detail:
      'Runs the testing, records each finding with evidence an engineer can reproduce, then comes back to check the fix held.',
    art: { variant: 'organ', palette: 'moss', seed: 8, highlights: 1 },
  },
  {
    title: 'Deputy',
    line: 'Knows your service and its history.',
    detail:
      'For long-term clients, a second named person who knows the service well enough to step in without starting again.',
    art: { variant: 'organ', palette: 'stone', seed: 15, highlights: 1 },
  },
  {
    title: 'Specialists',
    line: 'Named in every bid, with their employer.',
    detail:
      'Where a tender needs specialist work packages, we identify who delivers each part and which organisation employs them.',
    art: { variant: 'organ', palette: 'dark', seed: 27, highlights: 2 },
  },
];

function RoleCard({ role, index }: { role: (typeof roles)[number]; index: number }) {
  const [open, setOpen] = useState(false);
  const id = `role-${index}`;
  return (
    <Reveal delay={index * 0.06} className="w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-auto">
      <div className="relative aspect-square overflow-hidden rounded-3xl">
        <CausewayArt {...role.art} className="absolute inset-0" />
        <AnimatePresence>
          {open && (
            <motion.div
              id={id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 flex items-end bg-ink/85 p-6 text-white backdrop-blur-sm"
            >
              <p className="text-[0.9375rem] leading-snug">{role.detail}</p>
            </motion.div>
          )}
        </AnimatePresence>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={id}
          aria-label={open ? `Hide details for ${role.title}` : `More about the ${role.title.toLowerCase()}`}
          className="icon-btn absolute bottom-4 right-4 bg-white text-ink hover:scale-110"
        >
          <Plus className={cn('h-5 w-5 transition-transform duration-300', open && 'rotate-45')} />
        </button>
      </div>
      <h3 className="type-h4 mt-5">{role.title}</h3>
      <p className="mt-2 text-[0.9375rem] text-gray-60">{role.line}</p>
    </Reveal>
  );
}

export function TeamCards() {
  return (
    <div>
      <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 md:-mx-6 md:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:px-0">
        {roles.map((r, i) => (
          <RoleCard key={r.title} role={r} index={i} />
        ))}
      </div>
    </div>
  );
}
