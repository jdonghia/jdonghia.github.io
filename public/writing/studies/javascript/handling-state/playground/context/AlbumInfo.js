import { h } from "https://esm.sh/preact";
import { useContext } from "https://esm.sh/preact/compat";
import htm from "https://esm.sh/htm";
import { PlayerContext } from "./provider.js";
import { useRenderTracker } from "./hooks.js";

const html = htm.bind(h);

export function AlbumInfo() {
  var { ref, count } = useRenderTracker();
  var { playlist } = useContext(PlayerContext);

  return html`
    <div ref=${ref} class="section album-info">
      <span class="render-badge">AlbumInfo · ${count}</span>
      <div class="album-art"></div>
      <div>
        <div class="track-title">${playlist}</div>
        <div class="track-artist">Some Artist</div>
      </div>
    </div>
  `;
}
