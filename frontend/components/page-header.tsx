export function PageHeader({ title, text }: { title: string; text: string }) {
  return (
    <div className="mb-6">
      <h1 className="bg-gradient-to-r from-white to-indigo-300 bg-clip-text text-2xl font-semibold text-transparent md:text-3xl">{title}</h1>
      <p className="mt-1 text-sm text-zinc-400">{text}</p>
    </div>
  );
}
