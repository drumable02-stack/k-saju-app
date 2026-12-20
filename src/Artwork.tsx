import { useId } from "react";
import { View, Platform } from "react-native";
import Svg, { Path, Defs, RadialGradient, Rect, Stop } from "react-native-svg";

export const serif = Platform.select({
  web: 'Georgia, "Times New Roman", serif',
  ios: "Georgia",
  default: "serif",
});
const paths = {
  luck: "M12 2c5-4 10 2 5 7 7-3 9 6 3 7-2 1-5 0-7-3 3 7-5 11-7 6-1-2 0-4 2-6-7 3-9-6-3-7 2 0 4 1 5 3C8 6 9 3 12 2ZM12 12q4 8 10 10",
  shield: "M12 2 3 6v6q0 6 9 10 9-4 9-10V6ZM8 12l3 3 5-6",
  face: "M8 2H4a2 2 0 0 0-2 2v4m14-6h4a2 2 0 0 1 2 2v4M2 16v4a2 2 0 0 0 2 2h4m8 0h4a2 2 0 0 0 2-2v-4M8 8v2m8-2v2M8 15q4 4 8 0",
  calendar:
    "M4 5h16a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM2 10h20M7 2v5m10-5v5",
  chart:
    "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM10 2v5m4-5v5M10 17v5m4-5v5M2 10h5m-5 4h5m10-4h5m-5 4h5",
  love: "M12 21 3.5 12.5C-2.5 6 6 0 12 6.7 18 0 26.5 6 20.5 12.5Z",
  person: "M16 6.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2c0-6 16-6 16 0v2Z",
  edit: "M13 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-8M9 12 19 2a2.1 2.1 0 0 1 3 3L12 15l-4 1Zm8-8 3 3",
  menu: "M2 6h10M2 12h8M2 18h10M21 6l-6 6 6 6",
};
export function LineIcon({
  name,
  color = "#A6AEBF",
}: {
  name: keyof typeof paths;
  color?: string;
}) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Path
        d={paths[name]}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
export function Glow({ cool = false }: { cool?: boolean }) {
  const id = "halo" + useId().replace(/[^a-z0-9]/gi, "");
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: "-24%",
        right: "-24%",
        top: "-18%",
        bottom: "-18%",
      }}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop
              offset="0"
              stopColor={cool ? "#4F768E" : "#9B7B49"}
              stopOpacity={0.55}
            />
            <Stop
              offset=".58"
              stopColor={cool ? "#375669" : "#80653F"}
              stopOpacity={0.24}
            />
            <Stop
              offset="1"
              stopColor={cool ? "#375669" : "#80653F"}
              stopOpacity={0}
            />
          </RadialGradient>
        </Defs>
        <Rect width="100" height="100" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
