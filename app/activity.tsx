import History from "./history";

type Props = { live: boolean; address: string; balance: string; history?: string[] };

export default function Activity({ live, address, balance, history }: Props) {
  if (live) return <History address={address} refreshKey={balance} />;
  return (
    <section className="card">
      <h2>Activity</h2>
      {history?.length ? history.slice(0, 20).map((h, i) => <p key={i}>{h}</p>) : <p>No transactions yet.</p>}
    </section>
  );
}
