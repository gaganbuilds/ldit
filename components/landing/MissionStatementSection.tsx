const posterColumns = [
  {
    width: "9%",
    background:
      "linear-gradient(180deg, #f59c6c 0%, #f3b5a4 38%, #c7c9f2 72%, #9ebeff 100%)",
  },
  {
    width: "12%",
    background:
      "linear-gradient(180deg, #f8b893 0%, #f4a47b 35%, #d6c5eb 70%, #b3cdfe 100%)",
  },
  {
    width: "14%",
    background:
      "linear-gradient(180deg, #fcebd7 0%, #fad6be 35%, #f5b99d 72%, #c9cef5 100%)",
  },
  {
    width: "11%",
    background:
      "linear-gradient(180deg, #f7a67e 0%, #f3b9a2 42%, #e0c8e8 74%, #a8c6ff 100%)",
  },
  {
    width: "13%",
    background:
      "linear-gradient(180deg, #fff6ea 0%, #fde6cf 40%, #f9c6a6 75%, #f4a277 100%)",
  },
  {
    width: "11%",
    background:
      "linear-gradient(180deg, #f7b38b 0%, #f59b6d 45%, #e5b7ab 78%, #a6c3fc 100%)",
  },
  {
    width: "12%",
    background:
      "linear-gradient(180deg, #fde8d3 0%, #f8c6a6 40%, #d8c8ec 76%, #adc9fe 100%)",
  },
  {
    width: "10%",
    background:
      "linear-gradient(180deg, #f9c4a4 0%, #f6a073 48%, #f2b7a0 80%, #b9cffc 100%)",
  },
  {
    width: "8%",
    background:
      "linear-gradient(180deg, #fef0e0 0%, #f8bfa0 42%, #d5c7ed 76%, #a6c4fd 100%)",
  },
];

export function MissionStatementSection() {
  return (
    <section
      aria-label="The purpose behind LDIT"
      className="relative w-full overflow-hidden border-b border-border"
    >
      {/* Vertical rectangular color-block backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex h-full w-full"
      >
        {posterColumns.map((col, idx) => (
          <div
            key={idx}
            className="h-full shrink-0"
            style={{
              width: col.width,
              background: col.background,
            }}
          />
        ))}
      </div>

      {/* Halftone dot matrix overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30 mix-blend-multiply"
        style={{
          backgroundImage:
            "radial-gradient(rgba(24, 24, 23, 0.42) 1px, transparent 1px)",
          backgroundSize: "5px 5px",
        }}
      />

      {/* Subtle secondary screen-print cross-grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-15 mix-blend-multiply"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, rgba(24, 24, 23, 0.16) 0, rgba(24, 24, 23, 0.16) 1px, transparent 1px, transparent 4px)",
        }}
      />

      {/* Soft center readability veil preserving poster warmth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 78% 70% at 50% 50%, rgba(255, 248, 240, 0.36) 0%, rgba(255, 248, 240, 0) 100%)",
        }}
      />

      {/* Centered editorial typography */}
      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center justify-center px-5 py-24 text-center sm:px-8 sm:py-32 lg:py-36">
        <p className="mb-5 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#2c2a29]/85">
          THE PURPOSE BEHIND LDIT
        </p>
        <p className="font-serif text-2xl font-normal leading-[1.35] tracking-tight text-[#1a1918] sm:text-3xl lg:text-[2.35rem] lg:leading-[1.3]">
          We bring curious minds closer to real-world innovation — empowering
          emerging technologists to build meaningful products, solve real
          problems and shape technology that creates lasting impact.
        </p>
      </div>
    </section>
  );
}
