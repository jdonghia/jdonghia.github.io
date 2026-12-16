import htm from "https://esm.sh/htm";
import { h } from "https://esm.sh/preact";
import { PlayerContext, TOTAL_DURATION } from "./provider.js";
import { useSelector, useRenderTracker } from "./hooks.js";

const html = htm.bind(h);

export function Timestamp() {
  var { ref, count } = useRenderTracker();
  var timestamp = useSelector(PlayerContext, function (snapshot) {
    return snapshot.timestamp;
  });
  var progress = ((timestamp % TOTAL_DURATION) / TOTAL_DURATION) * 100;

  function formatTime(seconds) {
    var s = Math.max(0, Math.floor(seconds));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ":" + String(r).padStart(2, "0");
  }

  return html`
    <div ref=${ref} class="section">
      <span class="render-badge">Timestamp · ${count}</span>
      <div class="progress-bar">
        <div class="progress-fill" style=${{ width: progress + "%" }}></div>
      </div>
      <div class="time-row">
        <span>${formatTime(timestamp)}</span>
        <span>${formatTime(TOTAL_DURATION)}</span>
      </div>
    </div>
  `;
}
