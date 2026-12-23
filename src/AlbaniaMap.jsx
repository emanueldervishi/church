import { Link } from 'react-router-dom'
import map from './albania-map.json'

// The marker anchors are projected town centers. Labels are offset to stay
// readable at the national scale without changing the geographic positions.
const labels = {
  elbasan: { x: 228, y: 250, width: 98, side: 'right' },
  cerrik: { x: 66, y: 285, width: 96, side: 'left' },
  mollas: { x: 225, y: 340, width: 96, side: 'right' },
}

export default function AlbaniaMap({ t }) {
  return <div className="albania-map">
    <svg viewBox={map.viewBox.join(' ')} aria-labelledby="albania-map-title albania-map-description">
      <title id="albania-map-title">{t('Our three congregations in Albania', 'Tri bashkësitë tona në Shqipëri')}</title>
      <desc id="albania-map-description">{t('Interactive map with town-center markers for Elbasan, Cërrik and Mollas. Select a location to visit its page.', 'Hartë ndërvepruese me shenja të qendrave të Elbasanit, Cërrikut dhe Mollasit. Zgjidhni një vendndodhje për të vizituar faqen e saj.')}</desc>
      <g className="map-neighbors" fill="none" strokeWidth="1.25" vectorEffect="non-scaling-stroke" aria-hidden="true">
        {map.neighbors.map(country => <path key={country.name} d={country.path}/>)}
      </g>
      <path className="map-country-shape" d={map.country} strokeLinejoin="round"/>
      <g className="map-neighbor-labels" aria-hidden="true">
        <text x="46" y="32">{t('Montenegro','Mali i Zi')}</text>
        <text x="328" y="100">{t('Kosovo','Kosovë')}</text>
        <text x="324" y="195"><tspan x="324">{t('North','Maqedonia')}</tspan><tspan x="324" dy="12">{t('Macedonia','e Veriut')}</tspan></text>
        <text x="326" y="477">{t('Greece','Greqi')}</text>
      </g>
      <text x="182" y="205" className="map-country-name" textAnchor="middle">{t('ALBANIA','SHQIPËRI')}</text>
      {map.towns.map(town => {
        const [px, py] = town.point
        const label = labels[town.id]
        const edge = label.side === 'left' ? label.x + label.width : label.x
        const mid = label.side === 'left' ? edge + 10 : edge - 10
        return <Link className="map-town" to={'/churches/'+town.id} key={town.id} aria-label={t('Explore '+town.name+' church','Eksploro kishën në '+town.name)}>
          <path d={'M'+px+' '+py+' L'+mid+' '+(label.y+15)+' H'+edge} className="map-town-leader" fill="none" strokeWidth="1.5"/>
          <circle cx={px} cy={py} r="14" fill="transparent"/>
          <circle cx={px} cy={py} r="7" className="map-town-pin"/>
          <circle cx={px} cy={py} r="2.6" fill="#fff"/>
          <rect x={label.x-8} y={label.y-7} width={label.width+16} height="44" fill="transparent"/>
          <rect x={label.x} y={label.y} width={label.width} height="30" className="map-town-label"/>
          <text x={label.x+label.width/2} y={label.y+19.5} textAnchor="middle" className="map-town-text">{town.name}</text>
        </Link>
      })}
    </svg>
    <span className="map-note">{t('Town centers shown. Select a location.','Tregohen qendrat e qyteteve. Zgjidh një vendndodhje.')}</span>
  </div>
}
