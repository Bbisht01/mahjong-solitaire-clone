const PATHS = {
  back: "M15 5l-7 7 7 7",
  menu: "M4 7h16M4 12h16M4 17h10",
  close: "M6 6l12 12M18 6 6 18",
  next: "M9 5l7 7-7 7",
  settings: "M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5",
  theme: "M4 5h7v14H4zM14 5h6v6h-6zM14 14h6v5h-6z",
  award: "M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM9 13.500 7.500 21l4.500-2.500 4.500 2.500L15 13.500",
  undo: "M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-2",
  hint: "M9 18h6M10 21h4M8.500 15a6 6 0 1 1 7 0c-.6.5-.8 1.200-.8 2H9.300c0-.8-.2-1.500-.8-2z",
  shuffle: "M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3",
  magnet: "M5 4h4v9a3 3 0 0 0 6 0V4h4v9a7 7 0 0 1-14 0zM5 8h4M15 8h4",
  music:
    "M9 18V6l11-2v12M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM20 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z",
  sound: "M4 10v4h4l5 4V6L8 10zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11",
  voice: "M4 5h16v11H12l-5 4v-4H4zM8 9h8M8 12h5",
  vibration: "M8 4h8v16H8zM4.500 8v8M19.500 8v8",
  auto: "M4 12l5 5L20 6",
  match: "M4 6h8v11H4zM15 8.500l5 1.500-3 9-4-1.300",
  hidden: "M6 3h12v18H6zM12 8v.01M10 11c0-3 4-3 4-.5 0 1.500-2 1.700-2 3.500M12 17v.01",
  weather: "M7 15a4 4 0 1 1 1-7.900A5 5 0 0 1 17.500 9 3 3 0 0 1 17 15zM9 18v2M13 18v2M17 18v2",
  help: "M9 9c0-4 6-4 6-.5 0 2-3 2.500-3 5M12 18v.01",
  restart: "M20 12a8 8 0 1 1-2.500-5.800M20 3v4.500h-4.500",
  save: "M12 4v10M8 10.500l4 4 4-4M5 19h14",
  share: "M12 15V4M8 7.500 12 4l4 3.500M5 12v7h14v-7",
  about: "M12 11v6M12 7v.01",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  home: "M4 11l8-7 8 7M6 10v9h12v-9",
  calendar: "M5 6h14v14H5zM5 10h14M9 3v4M15 3v4",
  tasks: "M5 7l1.500 1.500L9 5.500M5 16l1.500 1.500L9 14.500M12 7h7M12 16h7",
  puzzle: "M5 8h4a2.300 2.300 0 1 1 4.500 0H18v4.500a2.300 2.300 0 1 1 0 4.500V20H5z",
  gift: "M4 9h16v4H4zM6 13v7h12v-7M12 9v11M12 9C8 9 7 4 10 4c2 0 2 5 2 5s0-5 2-5c3 0 2 5-2 5z",
  levels: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
};
export type IconName = keyof typeof PATHS;
export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
