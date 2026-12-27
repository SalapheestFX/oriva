import Legal from "../legal";
export default function Page() {
  return <Legal title="Privacy" points={["Your encrypted wallet stays in your browser. We do not receive your password or recovery phrase.", "Our server stores your wallet address, username, referrer, points and reward history.", "A profile photo you add is stored on our server and shown to people sending you OR.", "Your IP address is used briefly to limit abuse.", "Services involved include Vercel, Upstash, PublicNode, Blockscout, Google Fonts and jsDelivr.", "Contact us to ask for your account data to be deleted."]} />;
}
