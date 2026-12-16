import { h, createContext } from "https://esm.sh/preact";
import htm from "https://esm.sh/htm";
import { useStoreData } from "./hooks.js";

const html = htm.bind(h);

export const TOTAL_DURATION = 60;

export const PlayerContext = createContext(null);

export function PlayerProvider({ children }) {
  var data = {
    playlist: "Untitled Track",
    timestamp: 0,
    playing: true,
  };

  var player = useStoreData(data);

  return html`<${PlayerContext} value=${player}>${children}</${PlayerContext}>`;
}
