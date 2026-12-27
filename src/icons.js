import {
  createElement,
  Dna,
  Box,
  BookOpen,
  ClipboardCheck,
  NotebookPen,
  Search,
  GitFork,
  Leaf,
  HeartPulse,
  PanelLeft,
  Minus,
  Plus,
  Rotate3d,
  RotateCcw,
  Play,
  Pause,
  Scan,
  EyeOff,
  Undo2,
  Layers,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Focus,
  Maximize2,
  Minimize2,
  ChevronRight,
  Download,
  Compass,
  MessageCircleQuestion,
  Shuffle,
  MapPin,
} from "lucide";
const iconMap = {
  dna: Dna,
  box: Box,
  "book-open": BookOpen,
  "clipboard-check": ClipboardCheck,
  "notebook-pen": NotebookPen,
  search: Search,
  "git-fork": GitFork,
  leaf: Leaf,
  "heart-pulse": HeartPulse,
  "panel-left": PanelLeft,
  minus: Minus,
  plus: Plus,
  "rotate-3d": Rotate3d,
  "rotate-ccw": RotateCcw,
  play: Play,
  pause: Pause,
  scan: Scan,
  "eye-off": EyeOff,
  "undo-2": Undo2,
  layers: Layers,
  "arrow-left": ArrowLeft,
  "arrow-right": ArrowRight,
  "arrow-up-right": ArrowUpRight,
  focus: Focus,
  "maximize-2": Maximize2,
  "minimize-2": Minimize2,
  "chevron-right": ChevronRight,
  download: Download,
  compass: Compass,
  "message-circle-question": MessageCircleQuestion,
  shuffle: Shuffle,
  "map-pin": MapPin,
};
function icon(target, name, text = target.textContent.trim(), after = false) {
  const svg = createElement(iconMap[name]);
  for (const [key, value] of Object.entries({
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": 1.7,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": true,
  }))
    svg.setAttribute(key, value);

  target.classList.add("iconLabel");
  target.replaceChildren(
    ...(text ? (after ? [text, svg] : [svg, text]) : [svg]),
  );
}
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => icon(el, el.dataset.icon));

export { icon };
