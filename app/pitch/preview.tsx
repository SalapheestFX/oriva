import s from "./pitch.module.css";

const slides = [
  { img: "/send.png", title: "Send in seconds", text: "Move OR with a few taps." },
  { img: "/secure.jpg", title: "Your keys, your wallet", text: "Only you control your wallet." },
  { img: "/reward.jpg", title: "Earn rewards", text: "Collect points in the Oriva app." },
];

export default function Preview() {
  return (
    <div className={s.phone} aria-label="App preview">
      <div className={s.track}>
        {slides.map((x, i) => (
          <div className={s.screen} key={x.img}>
            {i === 2 ? (
              <>
                <div className={s.zoom} />
                <img className={s.gift} src="/giftbox.svg" alt="" />
              </>
            ) : (
              <img className={s.cover} src={x.img} alt="" />
            )}
            <div className={s.sheet}>
              <b>{x.title}</b>
              <small>{x.text}</small>
              <span className={s.fill}>Create a new wallet</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
