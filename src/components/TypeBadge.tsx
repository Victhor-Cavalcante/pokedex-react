import type { PokemonType } from '../data/pokemon';
import { typeColors, typeLabels } from '../data/pokemon';

type Props = { tipo: PokemonType };

export function TypeBadge({ tipo }: Props) {
  return <span className="type-badge" style={{ background: typeColors[tipo] }}>{typeLabels[tipo]}</span>;
}
