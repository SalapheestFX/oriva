import s from "./pitch.module.css";

export default function Preview() {
  return (
    <div className={s.phone} aria-label="App preview">
      <div className={s.track}>
        <div className={s.screen}>
          <img className={s.cover} src="/send.png" alt="" />
          <div className={s.sheet}><b>Send in seconds</b><span className={s.fill}>Create a new wallet</span></div>
        </div>
        <div className={s.screen}>
          <div className={s.tile}><small>@you</small><b>120 OR</b></div>
          <div className={s.actions}><span>Send</span><span>Receive</span><span>Refresh</span></div>
          <div className={s.tile}>Received from @friend · +5 OR</div>
          <small>Sample data</small>
        </div>
        <div className={s.screen}>
          <b>Daily mining</b>
          <img className={s.orb} src="/oriva-logo.svg" alt="" />
          <span className={s.fill}>Tap to mine 10 OR</span>
        </div>
      </div>
    </div>
  );
}
