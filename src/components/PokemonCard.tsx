import type { CSSProperties } from 'react';
import type { Pokemon, PokemonType } from '../data/pokemon';
import { artworkUrl, typeColors } from '../data/pokemon';
import { TypeBadge } from './TypeBadge';

const coresPasteis: Record<PokemonType, string> = {
  grass: '#EAF5EE', fire: '#FCEEE8', water: '#EAF3FC', electric: '#FFF7D9',
  psychic: '#F3ECFA', fairy: '#FCEFF4', poison: '#F3ECF8', ground: '#F5EFE4',
  rock: '#F1ECE5', ice: '#EAF5F8', normal: '#F3EFEA', dragon: '#EDF0FB',
  ghost: '#EFEAF5', bug: '#EEF4E3', fighting: '#F8ECE6', flying: '#EDF4FC',
};

type Props = {
  pokemon: Pokemon;
  selecionado: boolean;
  aoSelecionar: (pokemon: Pokemon) => void;
};

export function PokemonCard({ pokemon, selecionado, aoSelecionar }: Props) {
  const tipoPrincipal = pokemon.types[0];
  const cor = typeColors[tipoPrincipal];

  return (
    <button
      type="button"
      className={`pokemon-card ${selecionado ? 'is-selected' : ''}`}
      onClick={() => aoSelecionar(pokemon)}
      aria-pressed={selecionado}
      aria-label={`Abrir detalhes de ${pokemon.name}, número ${pokemon.id}`}
      style={{ '--card-accent': cor, '--card-tint': coresPasteis[tipoPrincipal] } as CSSProperties}
    >
      <span className="card-frame">
        <span className="card-header">
          <span className="card-name">{pokemon.name}</span>
          <span className="card-number">#{String(pokemon.id).padStart(3, '0')}</span>
        </span>

        <span className="card-art" aria-hidden="true">
          <span className="card-art-bg" />
          <img
            src={artworkUrl(pokemon.id)}
            loading="lazy"
            alt={`Ilustração de ${pokemon.name}`}
            onError={e => { e.currentTarget.style.opacity = '0'; }}
          />
        </span>

        <span className="card-types">
          {pokemon.types.map(tipo => <TypeBadge key={tipo} tipo={tipo} />)}
        </span>

        <span className="card-info">
          <span className="card-info-item card-info-habitat">
            <span className="card-info-label">Habitat</span>
            <span className="card-info-value">{pokemon.habitat}</span>
          </span>
          <span className="card-info-meta">
            <span className="card-info-item">
              <span className="card-info-label">Altura</span>
              <span className="card-info-value">{pokemon.height.toLocaleString('pt-BR')} m</span>
            </span>
            <span className="card-info-item">
              <span className="card-info-label">Peso</span>
              <span className="card-info-value">{pokemon.weight.toLocaleString('pt-BR')} kg</span>
            </span>
          </span>
        </span>
      </span>
    </button>
  );
}
