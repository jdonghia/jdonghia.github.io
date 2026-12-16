import { h } from "https://esm.sh/preact";
import htm from "https://esm.sh/htm";
import { PlayerContext } from "./provider.js";
import { useSelector, useRenderTracker } from "./hooks.js";

const html = htm.bind(h);

export function AlbumInfo() {
  var { ref, count } = useRenderTracker();
  var playlist = useSelector(PlayerContext, function (snapshot) {
    return snapshot.playlist;
  });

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
