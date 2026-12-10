export default function Home() {
  return (
    <main className="grain relative min-h-[100dvh] w-full overflow-hidden bg-background text-foreground flex flex-col">
      {/* columnar jointing: faint hex-column verticals */}
      <div aria-hidden className="pointer-events-none absolute inset-0 flex justify-between px-[6vw] opacity-0" style={{ animation: 'fade 0.8s ease 0.05s forwards' }}>
        {Array.from({ length: 7 }).map((_, i) => (
          <span key={i} className="w-px h-full bg-foreground/[0.06]" />
        ))}
      </div>

      <div className="relative flex-1 flex flex-col justify-end px-[6vw] pb-[10vh]">
        <div className="flex items-center gap-4 mb-6 opacity-0" style={{ animation: 'fade 0.55s ease 0.3s forwards' }}>
          <span className="block h-2 w-2 bg-accent" style={{ animation: 'pulse-ember 3.2s ease-in-out infinite' }} />
          <p data-testid="text-coming-soon" className="font-mono text-xs sm:text-sm uppercase tracking-[0.4em] text-muted-foreground">
            Coming soon
          </p>
        </div>
        <div
          className="h-px w-full bg-foreground/80 origin-left mb-4"
          style={{ transform: 'scaleX(0)', animation: 'drawx 0.65s cubic-bezier(.7,0,.2,1) 0.05s forwards' }}
        />
        <div className="overflow-hidden">
          <h1
            data-testid="text-brand"
            className="font-sans font-black uppercase leading-[0.8] tracking-[-0.04em] text-foreground opacity-0 origin-bottom"
            style={{
              fontSize: 'clamp(4.5rem, 24vw, 26rem)',
              fontStretch: '62%',
              animation: 'rise 0.65s cubic-bezier(.2,.8,.2,1) 0.15s forwards',
            }}
          >
            Basalt
          </h1>
        </div>
      </div>
    </main>
  );
}
