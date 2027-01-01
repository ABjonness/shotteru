import { fitFont } from "@/lib/fitText";
import { fontFamily } from "./stage";

interface Props extends React.HTMLAttributes<HTMLSpanElement> {
  text: string;
  /** Alle mål i px. */
  maxWidth: number;
  base: number;
  min: number;
  weight?: number;
}

/** Én linje som krympes til den får plass, og først deretter kuttes med ellipse. */
const FitText: React.FC<Props> = ({ text, maxWidth, base, min, weight = 800, className = "", style, ...rest }) => {
  // Litt luft, siden nettleseren og lerretet ikke måler helt likt.
  const { size } = fitFont({ text, maxWidth: maxWidth * 0.985, base, min, weight, family: fontFamily() });
  return (
    <span
      {...rest}
      className={`s-kutt ${className}`}
      style={{ ...style, maxWidth, fontSize: size, fontWeight: weight }}
    >
      {text}
    </span>
  );
};

export default FitText;
