export default function ToolPageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <header className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
      <p className="mb-3 text-[13px] font-medium tracking-[0.08em] text-[#6e6e73] uppercase">
        {eyebrow}
      </p>
      <h1 className="apple-headline text-[32px] sm:text-[40px] md:text-[48px]">
        {title}
      </h1>
      <p className="apple-subhead mx-auto mt-4 max-w-2xl">{description}</p>
    </header>
  );
}
