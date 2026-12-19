// Fundo urbano noturno feito só com CSS e SVG, sem imagens externas.
export default function CityBackground() {
  return (
    <div className="city-bg" aria-hidden="true">
      <svg className="skyline" viewBox="0 0 1200 260" preserveAspectRatio="xMidYMax slice">
        <g fill="#0b0d11">
          <rect x="0" y="150" width="70" height="110" />
          <rect x="60" y="110" width="50" height="150" />
          <rect x="105" y="170" width="60" height="90" />
          <rect x="160" y="80" width="46" height="180" />
          <rect x="200" y="130" width="80" height="130" />
          <rect x="275" y="100" width="55" height="160" />
          <rect x="325" y="155" width="70" height="105" />
          <rect x="400" y="60" width="60" height="200" />
          <rect x="455" y="125" width="50" height="135" />
          <rect x="500" y="90" width="80" height="170" />
          <rect x="575" y="140" width="55" height="120" />
          <rect x="625" y="40" width="65" height="220" />
          <rect x="685" y="115" width="60" height="145" />
          <rect x="740" y="85" width="50" height="175" />
          <rect x="785" y="150" width="75" height="110" />
          <rect x="855" y="70" width="60" height="190" />
          <rect x="910" y="125" width="55" height="135" />
          <rect x="960" y="100" width="70" height="160" />
          <rect x="1025" y="150" width="60" height="110" />
          <rect x="1080" y="80" width="55" height="180" />
          <rect x="1130" y="130" width="70" height="130" />
        </g>
        <g fill="#7dd3fc" opacity="0.5">
          <rect x="172" y="100" width="3" height="4" />
          <rect x="412" y="90" width="3" height="4" />
          <rect x="640" y="70" width="3" height="4" />
          <rect x="868" y="100" width="3" height="4" />
          <rect x="1094" y="110" width="3" height="4" />
        </g>
      </svg>
    </div>
  );
}
