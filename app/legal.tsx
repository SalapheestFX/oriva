export default function Legal({ title, points }: { title: string; points: string[] }) {
  return (
    <main className="legal">
      <a href="/">← Back</a>
      <h2>{title}</h2>
      <section className="card">{points.map((p) => <p key={p}>{p}</p>)}</section>
      <p>Contact: salapheest@gmail.com</p>
    </main>
  );
}
