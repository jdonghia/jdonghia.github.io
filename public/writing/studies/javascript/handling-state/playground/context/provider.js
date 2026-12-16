import { h, createContext } from "https://esm.sh/preact";
import { useState } from "https://esm.sh/preact/compat";
import htm from "https://esm.sh/htm";

const html = htm.bind(h);

export const TOTAL_DURATION = 60;

export const PlayerContext = createContext(null);

export function PlayerProvider({ children }) {
  var [playlist, setPlaylist] = useState("Untitled Track");
  var [timestamp, setTimestamp] = useState(0);
  var [playing, setPlaying] = useState(true);

  var value = {
    playlist: playlist,
    setPlaylist: setPlaylist,
    timestamp: timestamp,
    setTimestamp: setTimestamp,
    playing: playing,
    setPlaying: setPlaying,
  };

  return html`<${PlayerContext} value=${value}>${children}</${PlayerContext}>`;
}
