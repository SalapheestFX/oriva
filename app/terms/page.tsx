import Legal from "../legal";
export default function Page() {
  return <Legal title="Terms and risks" points={["Do not store real funds in this preview. It has not had a security audit.", "You control your recovery phrase. We cannot recover it.", "OR points have no monetary value and are not a promise of future tokens or payment.", "Balances may be reset, and accounts that abuse rewards may be removed.", "The service is provided as is and may change or stop."]} />;
}
