import type { Pokemon, PokemonType } from '../data/pokemon';

const API_URL = 'https://pokeapi.co/api/v2';
const SUPPORTED_TYPES = new Set<PokemonType>([
  'normal', 'fire', 'water', 'grass', 'electric', 'ice',
  'fighting', 'poison', 'ground', 'flying', 'psychic',
  'bug', 'rock', 'ghost', 'dragon', 'fairy',
]);

export interface PokemonApi {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: { type: { name: string } }[];
  abilities?: { ability: { name: string } }[];
  stats: { base_stat: number; stat: { name: string } }[];
}

interface PokemonListResponse {
  results: { name: string; url: string }[];
}

interface PokemonSpeciesResponse {
  habitat: { name: string } | null;
  flavor_text_entries: { flavor_text: string; language: { name: string } }[];
}

async function requestJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`PokéAPI retornou HTTP ${response.status}.`);
  return response.json() as Promise<T>;
}

export async function getPokemon(id: number | string, signal?: AbortSignal): Promise<PokemonApi> {
  return requestJson<PokemonApi>(`${API_URL}/pokemon/${encodeURIComponent(String(id).toLowerCase())}`, signal);
}

export function mapPokemon(data: PokemonApi): Pokemon {
  const types = data.types.map(item => item.type.name)
    .filter((name): name is PokemonType => SUPPORTED_TYPES.has(name as PokemonType));
  const stats = Object.fromEntries(data.stats.map(item => [item.stat.name, item.base_stat]));
  return {
    id: data.id,
    name: data.name.charAt(0).toUpperCase() + data.name.slice(1).replace(/-/g, ' '),
    types: types.length ? types : ['normal'],
    height: data.height / 10,
    weight: data.weight / 10,
    stats: [
      stats.hp ?? 0, stats.attack ?? 0, stats.defense ?? 0,
      stats['special-attack'] ?? 0, stats['special-defense'] ?? 0,
      stats.speed ?? 0,
    ],
    description: 'Selecione este Pokémon para consultar a descrição da espécie.',
    habitat: 'Não informado',
  };
}

/** Carrega 60 espécies reais em lotes pequenos para limitar requisições simultâneas. */
export async function getPokemonCatalog(signal?: AbortSignal): Promise<Pokemon[]> {
  const list = await requestJson<PokemonListResponse>(`${API_URL}/pokemon?limit=60&offset=0`, signal);
  const result: Pokemon[] = [];
  const BATCH_SIZE = 8;
  for (let i = 0; i < list.results.length; i += BATCH_SIZE) {
    const batch = list.results.slice(i, i + BATCH_SIZE);
    const items = await Promise.all(batch.map(item => requestJson<PokemonApi>(item.url, signal)));
    result.push(...items.map(mapPokemon));
  }
  return result.sort((a, b) => a.id - b.id);
}

export async function getPokemonSpecies(id: number, signal?: AbortSignal): Promise<Pick<Pokemon, 'description' | 'habitat'>> {
  const data = await requestJson<PokemonSpeciesResponse>(`${API_URL}/pokemon-species/${id}`, signal);
  const entry = data.flavor_text_entries.find(item => item.language.name === 'pt')
    ?? data.flavor_text_entries.find(item => item.language.name === 'en');
  return {
    description: entry?.flavor_text.replace(/[\n\f\r]+/g, ' ').trim() || 'Descrição indisponível.',
    habitat: data.habitat?.name.replace(/-/g, ' ') ?? 'Não informado',
  };
}
