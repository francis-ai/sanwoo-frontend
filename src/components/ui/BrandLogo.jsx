import logoGreen from "../../assets/logos/sanwoo-logo-green.png";
import logoWhite from "../../assets/logos/sanwoo-logo-white.png";
import symbolGreen from "../../assets/logos/sanwoo-symbol-green.png";
import symbolWhite from "../../assets/logos/sanwoo-symbol-white.png";

const logoAssets = {
  full: { green: logoGreen, white: logoWhite },
  symbol: { green: symbolGreen, white: symbolWhite },
};

export default function BrandLogo({ variant = "full", tone = "green", alt = "Sanwoo", className = "" }) {
  const asset = logoAssets[variant]?.[tone];
  if (!asset) throw new Error(`Unsupported Sanwoo logo variant or tone: ${variant}/${tone}`);

  return <img className={className} src={asset} alt={alt} />;
}
