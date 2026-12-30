/** A section's name, a fact and a hint, small and at slightly different heights. */
export function Tops({ title, fact, hint }: { title: string; fact: string; hint: string }) {
  return (
    <div className="ms-tops">
      <h2>{title}</h2>
      <p>{fact}</p>
      <p>{hint}</p>
    </div>
  );
}
