export function PageTitle({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-8 max-w-3xl">
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      {children ? <div className="mt-3 text-[var(--muted)]">{children}</div> : null}
    </div>
  );
}
