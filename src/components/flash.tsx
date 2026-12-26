export default async function Flash({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const { m } = await searchParams;
  return m ? <p className="flash" role="status">{m.slice(0, 200)}</p> : null;
}
