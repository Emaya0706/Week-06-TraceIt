import { useState } from "react";
import { ArrowClockwise, Check, MapPin } from "@phosphor-icons/react";
import useReveal from "../hooks/useReveal";

function StoryCard({ type, location }) {
  return (
    <div className={"story-card story-" + type.toLowerCase()}>
      <span className="story-type">{type} report</span>
      <img src={import.meta.env.BASE_URL + "images/wallet.webp"} alt="" />
      <strong>Leather wallet</strong>
      <small><MapPin size={13} /> {location}</small>
    </div>
  );
}

export default function MatchStory() {
  const [play, setPlay] = useState(0);
  const { ref, visible } = useReveal();

  function replay() {
    setPlay((current) => current + 1);
  }

  return (
    <aside className="match-story" aria-label="Example of how TraceIt works">
      <div className="story-top">
        <span>How TraceIt works</span>
        <button type="button" className="story-replay" onClick={replay} aria-label="Replay matching animation">
          <ArrowClockwise size={19} /> Replay
        </button>
      </div>
      <h2>Lost things.<br />Found together.</h2>
      <div ref={ref} className="story-scene">
        <div className={visible ? "playing" : ""} key={play}>
          <div className="story-board" aria-hidden="true">
            <StoryCard type="Lost" location="Central station" />
            <div className="story-connection"><span /></div>
            <StoryCard type="Found" location="Central station" />
            <div className="story-check"><Check size={23} weight="bold" /></div>
          </div>
          <div className="story-result">
            <span className="story-dot" />
            <div>
              <strong>One item, back home.</strong>
              <p>A claim connects the owner with the finder.</p>
            </div>
          </div>
        </div>
      </div>
      <p className="story-foot">An example reunion. Actual claims are reviewed by the finder.</p>
    </aside>
  );
}
