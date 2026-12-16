import { h, render } from "https://esm.sh/preact";
import htm from "https://esm.sh/htm";
import { PlayerProvider } from "./provider.js";
import { AlbumInfo } from "./AlbumInfo.js";
import { Timestamp } from "./Timestamp.js";
import { Controls } from "./Controls.js";

const html = htm.bind(h);

function App() {
  return html`
    <div class="card">
      <${PlayerProvider}>
        <${AlbumInfo} />
        <${Timestamp} />
        <${Controls} />
      </${PlayerProvider}>
    </div>
  `;
}

render(html`<${App} />`, document.body);
