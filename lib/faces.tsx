import type { ReactNode } from "react";

/** Tile pictures, drawn as SVG in a 60 x 80 box so they stay sharp at every size. */
export interface Face {
  id: string;
  name: string;
  art: ReactNode;
}

const RED = "#c8342f",
  GREEN = "#1f7d4f",
  BLUE = "#23539b",
  INK = "#26232b",
  CREAM = "#fff8e6";
const SERIF = "'Songti SC','Noto Serif JP','Noto Serif CJK JP','Yu Mincho','MS Mincho',SimSun,serif";
type Dot = [x: number, y: number, color: string];

function Dots({ at, r }: { at: Dot[]; r: number }) {
  return at.map(([x, y, color]) => (
    <g key={`${x}-${y}`}>
      <circle cx={x} cy={y} r={r} fill={color} />
      <circle cx={x} cy={y} r={r * 0.7} fill="none" stroke={CREAM} strokeWidth={r * 0.16} />
      <circle cx={x} cy={y} r={r * 0.26} fill={CREAM} />
    </g>
  ));
}
function Petals({
  n,
  d,
  rx,
  ry,
  color,
  cy = 30,
}: {
  n: number;
  d: number;
  rx: number;
  ry: number;
  color: string;
  cy?: number;
}) {
  return Array.from({ length: n }, (_, i) => (
    <ellipse
      key={i}
      cx={30}
      cy={cy - d}
      rx={rx}
      ry={ry}
      fill={color}
      transform={`rotate(${(i * 360) / n} 30 ${cy})`}
    />
  ));
}
function Stick({
  x,
  y,
  color,
  h = 20,
  tilt = 0,
}: {
  x: number;
  y: number;
  color: string;
  h?: number;
  tilt?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <rect x={-3.5} y={-h / 2} width={7} height={h} rx={3} fill={color} />
      <rect x={-4.5} y={-1.5} width={9} height={3} rx={1.5} fill={color} />
      <path
        d={`M-1 ${-h / 2 + 3}V-3M-1 3V${h / 2 - 3}`}
        stroke={CREAM}
        strokeOpacity={0.6}
        strokeWidth={1.3}
        strokeLinecap="round"
      />
    </g>
  );
}
const Sticks = ({ xs, y, color, h }: { xs: number[]; y: number; color: string; h: number }) =>
  xs.map((x) => <Stick key={x} x={x} y={y} color={color} h={h} />);
const Glyph = ({
  children,
  x = 30,
  y,
  size,
  color,
}: {
  children: string;
  x?: number;
  y: number;
  size: number;
  color: string;
}) => (
  <text x={x} y={y} fontSize={size} fill={color} fontFamily={SERIF} fontWeight={700} textAnchor="middle">
    {children}
  </text>
);
/** Small corner mark for players who do not read the characters */
const Mark = ({ children, color }: { children: ReactNode; color: string }) => (
  <text x={53} y={13} fontFamily="sans-serif" fontSize={13} fontWeight={700} textAnchor="middle" fill={color}>
    {children}
  </text>
);
const Stem = () => (
  <>
    <path d="M30 78C30 66 30 60 30 50" stroke={GREEN} strokeWidth={3} fill="none" />
    <path
      d="M30 72C20 72 13 66 11 59C22 58 29 63 30 72zM30 68C40 68 47 62 49 55C38 54 31 59 30 68z"
      fill={GREEN}
    />
  </>
);

const DOTS: { r: number; at: Dot[] }[] = [
  {
    r: 12.5,
    at: [
      [30, 22, BLUE],
      [30, 58, GREEN],
    ],
  },
  {
    r: 12.5,
    at: [
      [15, 17, BLUE],
      [30, 40, RED],
      [45, 63, GREEN],
    ],
  },
  {
    r: 10.5,
    at: [
      [17, 22, BLUE],
      [43, 22, GREEN],
      [17, 58, GREEN],
      [43, 58, BLUE],
    ],
  },
  {
    r: 10.5,
    at: [
      [15, 18, BLUE],
      [45, 18, GREEN],
      [30, 40, RED],
      [15, 62, GREEN],
      [45, 62, BLUE],
    ],
  },
  {
    r: 10.5,
    at: [
      [18, 16, GREEN],
      [42, 16, GREEN],
      [18, 41, RED],
      [42, 41, RED],
      [18, 64, RED],
      [42, 64, RED],
    ],
  },
  {
    r: 8,
    at: [
      [13, 12, GREEN],
      [30, 20, GREEN],
      [47, 28, GREEN],
      [18, 48, RED],
      [42, 48, RED],
      [18, 67, RED],
      [42, 67, RED],
    ],
  },
  {
    r: 8,
    at: [13, 31, 49, 67].flatMap((y): Dot[] => [
      [18, y, BLUE],
      [42, y, BLUE],
    ]),
  },
  {
    r: 8.3,
    at: (
      [
        [15, GREEN],
        [40, RED],
        [65, BLUE],
      ] as [number, string][]
    ).flatMap(([y, c]) => [12, 30, 48].map((x): Dot => [x, y, c])),
  },
];
const THREE = [13, 30, 47];
const BAMBOO: ReactNode[] = [
  <>
    <path d="M33 44C40 56 46 64 50 73C40 70 32 62 27 52z" fill={BLUE} />
    <path
      d="M30 47C33 58 35 66 36 76C28 70 23 60 22 50zM12 30C12 18 24 14 30 20C40 26 44 38 36 50C28 58 14 52 13 40z"
      fill={GREEN}
    />
    <path d="M24 32C36 30 44 38 46 50C34 52 25 46 24 32zM23 11c1-5 5-7 8-7-1 3-2 6-5 9z" fill={RED} />
    <circle cx={21} cy={19} r={9} fill={GREEN} />
    <path d="M13 17 4 21l10 3z" fill="#d99a1e" />
    <circle cx={19} cy={17.5} r={2.2} fill={CREAM} />
    <circle cx={19} cy={17.5} r={1} fill={INK} />
  </>,
  <>
    <Stick x={30} y={22} color={GREEN} h={28} />
    <Stick x={30} y={58} color={BLUE} h={28} />
  </>,
  <>
    <Stick x={30} y={22} color={RED} h={28} />
    <Sticks xs={[17, 43]} y={58} color={GREEN} h={28} />
  </>,
  <>
    <Stick x={17} y={22} color={BLUE} h={28} />
    <Stick x={43} y={22} color={GREEN} h={28} />
    <Stick x={17} y={58} color={GREEN} h={28} />
    <Stick x={43} y={58} color={BLUE} h={28} />
  </>,
  <>
    <Stick x={14} y={22} color={GREEN} h={26} />
    <Stick x={46} y={22} color={BLUE} h={26} />
    <Stick x={30} y={40} color={RED} h={28} />
    <Stick x={14} y={58} color={BLUE} h={26} />
    <Stick x={46} y={58} color={GREEN} h={26} />
  </>,
  <>
    <Sticks xs={THREE} y={22} color={GREEN} h={28} />
    <Sticks xs={THREE} y={58} color={BLUE} h={28} />
  </>,
  <>
    <Stick x={30} y={14} color={RED} h={19} />
    <Sticks xs={THREE} y={39} color={GREEN} h={20} />
    <Sticks xs={THREE} y={64} color={BLUE} h={20} />
  </>,
  <>
    {(
      [
        [22, GREEN, 24],
        [58, BLUE, -24],
      ] as [number, string, number][]
    ).map(([y, c, t]) => (
      <g key={y}>
        <Sticks xs={[10, 50]} y={y} color={c} h={28} />
        <Stick x={23} y={y} color={c} h={26} tilt={t} />
        <Stick x={37} y={y} color={c} h={26} tilt={-t} />
      </g>
    ))}
  </>,
  <>
    <Sticks xs={THREE} y={15} color={RED} h={20} />
    <Sticks xs={THREE} y={40} color={GREEN} h={20} />
    <Sticks xs={THREE} y={65} color={BLUE} h={20} />
  </>,
];

const CLASSIC: Face[] = [
  {
    id: "dot1",
    name: "1 circle",
    art: (
      <>
        <circle cx={30} cy={40} r={24} fill={GREEN} />
        <circle cx={30} cy={40} r={20} fill={CREAM} />
        <Petals n={8} d={12} rx={4.6} ry={7} color={RED} cy={40} />
        <circle cx={30} cy={40} r={6.5} fill={BLUE} />
        <circle cx={30} cy={40} r={2.5} fill={CREAM} />
      </>
    ),
  },
  ...DOTS.map((d, i): Face => ({ id: `dot${i + 2}`, name: `${i + 2} circles`, art: <Dots {...d} /> })),
  ...BAMBOO.map((art, i): Face => ({
    id: `bamboo${i + 1}`,
    name: i ? `${i + 1} bamboo` : "1 bamboo, a bird",
    art,
  })),
  ...[..."一二三四五六七八九"].map((c, i): Face => ({
    id: `char${i + 1}`,
    name: `${i + 1} character`,
    art: (
      <>
        <Glyph x={28} y={35} size={32} color={BLUE}>
          {c}
        </Glyph>
        <Glyph y={72} size={36} color={RED}>
          萬
        </Glyph>
        <Mark color={INK}>{i + 1}</Mark>
      </>
    ),
  })),
  ...[
    ["東", "East"],
    ["南", "South"],
    ["西", "West"],
    ["北", "North"],
  ].map(([c, name]): Face => ({
    id: name.toLowerCase(),
    name: `${name} wind`,
    art: (
      <>
        <Glyph y={60} size={50} color={INK}>
          {c}
        </Glyph>
        <Mark color={BLUE}>{name[0]}</Mark>
      </>
    ),
  })),
  {
    id: "red",
    name: "Red dragon",
    art: (
      <Glyph y={59} size={54} color={RED}>
        中
      </Glyph>
    ),
  },
  {
    id: "green",
    name: "Green dragon",
    art: (
      <Glyph y={59} size={52} color={GREEN}>
        發
      </Glyph>
    ),
  },
  {
    id: "white",
    name: "White dragon",
    art: (
      <>
        <path d="M7 8h46v64H7z" fill="none" stroke={BLUE} strokeWidth={4} />
        <path d="M14 15h32v50H14z" fill="none" stroke={BLUE} strokeWidth={2} />
      </>
    ),
  },
  {
    id: "plum",
    name: "Plum blossom",
    art: (
      <>
        <Stem />
        <Petals n={5} d={11} rx={9} ry={10} color="#e0567f" />
        <circle cx={30} cy={30} r={5} fill="#f5c242" />
      </>
    ),
  },
  {
    id: "mum",
    name: "Chrysanthemum",
    art: (
      <>
        <Stem />
        <Petals n={14} d={14} rx={3.4} ry={9} color="#e8a317" />
        <Petals n={9} d={7} rx={3} ry={6} color="#f7cf57" />
        <circle cx={30} cy={30} r={4} fill="#a8590f" />
      </>
    ),
  },
  {
    id: "orchid",
    name: "Orchid",
    art: (
      <>
        <Stem />
        <Petals n={3} d={13} rx={7} ry={12} color="#8a55c4" cy={32} />
        <Petals n={3} d={-10} rx={5.5} ry={9} color="#b98be3" cy={32} />
        <circle cx={30} cy={32} r={4.5} fill="#f5c242" />
      </>
    ),
  },
  {
    id: "lotus",
    name: "Lotus",
    art: (
      <>
        <path d="M4 64C14 74 46 74 56 64C46 58 14 58 4 64z" fill={GREEN} />
        <path d="M30 18C40 32 40 48 30 60C20 48 20 32 30 18z" fill="#f08aa8" />
        <path
          d="M13 28C25 34 31 46 30 60C17 56 11 42 13 28zM47 28C35 34 29 46 30 60C43 56 49 42 47 28z"
          fill="#e56a90"
        />
        <path
          d="M4 42C16 42 27 50 30 60C18 63 7 56 4 42zM56 42C44 42 33 50 30 60C42 63 53 56 56 42z"
          fill="#f7b3c6"
        />
      </>
    ),
  },
];

/** Large numbers and plain shapes, for small screens and tired eyes */
const SHAPES = [
  { name: "circle", color: BLUE, shape: <circle cx={30} cy={40} r={26} fill={BLUE} /> },
  { name: "square", color: GREEN, shape: <rect x={5} y={15} width={50} height={50} rx={9} fill={GREEN} /> },
  { name: "diamond", color: RED, shape: <path d="M30 6 58 40 30 74 2 40z" fill={RED} /> },
];
const Big = ({ children, color, size = 40 }: { children: ReactNode; color: string; size?: number }) => (
  <text
    x={30}
    y={40 + size * 0.36}
    fontSize={size}
    fontFamily="'Zen Maru Gothic',system-ui,sans-serif"
    fontWeight={700}
    textAnchor="middle"
    fill={color}
  >
    {children}
  </text>
);
const SIMPLE: Face[] = [
  ...SHAPES.flatMap(({ name, shape }) =>
    Array.from({ length: 9 }, (_, i): Face => ({
      id: `${name}${i + 1}`,
      name: `${i + 1} in a ${name}`,
      art: (
        <>
          {shape}
          <Big color="#fff" size={34}>
            {i + 1}
          </Big>
        </>
      ),
    })),
  ),
  ...["East", "South", "West", "North"].map((name): Face => ({
    id: name,
    name,
    art: (
      <Big color={INK} size={54}>
        {name[0]}
      </Big>
    ),
  })),
  {
    id: "star",
    name: "Star",
    art: <path d="M30 10 38 31 59 32 42 46 48 67 30 55 12 67 18 46 1 32 22 31z" fill="#e8a317" />,
  },
  {
    id: "heart",
    name: "Heart",
    art: (
      <path d="M30 68C6 50 2 38 6 27 11 14 25 15 30 27 35 15 49 14 54 27 58 38 54 50 30 68z" fill="#d9487c" />
    ),
  },
  { id: "moon", name: "Moon", art: <path d="M40 12A29 29 0 1 0 56 52 25 25 0 0 1 40 12z" fill="#6a4a9c" /> },
  ...CLASSIC.slice(-4),
];

const PICTURES: Face[] = (
  [
    ["🍎", "Apple"],
    ["🍋", "Lemon"],
    ["🍇", "Grapes"],
    ["🍓", "Strawberry"],
    ["🍑", "Peach"],
    ["🍍", "Pineapple"],
    ["🥥", "Coconut"],
    ["🥑", "Avocado"],
    ["🌽", "Corn"],
    ["🍄", "Mushroom"],
    ["🥕", "Carrot"],
    ["🍞", "Bread"],
    ["🧀", "Cheese"],
    ["🥚", "Egg"],
    ["🍔", "Burger"],
    ["🍕", "Pizza"],
    ["🌮", "Taco"],
    ["🍙", "Rice ball"],
    ["🍩", "Doughnut"],
    ["🍦", "Ice cream"],
    ["🎂", "Cake"],
    ["🍪", "Cookie"],
    ["☕", "Coffee"],
    ["🐼", "Panda"],
    ["🐱", "Cat"],
    ["🐶", "Dog"],
    ["🦊", "Fox"],
    ["🐸", "Frog"],
    ["🐧", "Penguin"],
    ["🦋", "Butterfly"],
    ["🐢", "Turtle"],
    ["🌸", "Blossom"],
    ["🌻", "Sunflower"],
    ["🌙", "Moon"],
    ["⭐", "Star"],
    ["🎈", "Balloon"],
    ["🚲", "Bicycle"],
    ["🌂", "Umbrella"],
  ] as const
).map(([emoji, name]) => ({
  id: name,
  name,
  art: (
    <text x={30} y={56} fontSize={44} textAnchor="middle">
      {emoji}
    </text>
  ),
}));

/** Every set has the same number of pictures, so it can be changed in the middle of a game. */
export const TILE_SETS = {
  classic: { name: "Classic", faces: CLASSIC },
  simple: { name: "Big and simple", faces: SIMPLE },
  pictures: { name: "Pictures", faces: PICTURES },
};
export type TileSet = keyof typeof TILE_SETS;
export const FACE_COUNT = CLASSIC.length;
