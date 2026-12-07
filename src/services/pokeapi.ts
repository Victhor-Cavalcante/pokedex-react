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

/** Carrega os primeiros 60 Pokémon em lotes e entrega cada resultado assim que chega. */
export async function getPokemonCatalog(
  loadedUrls: ReadonlySet<string>,
  onPokemon: (pokemon: Pokemon, url: string) => void,
  signal: AbortSignal,
): Promise<number> {
  const request = <T>(url: string) =>
    requestJson<T>(url, AbortSignal.any([signal, AbortSignal.timeout(10000)]));
  const list = await request<PokemonListResponse>(`${API_URL}/pokemon/?limit=60&offset=0`);
  const pending = list.results.filter(item => !loadedUrls.has(item.url));
  const batchSize = 8;
  let failed = 0;

  for (let i = 0; i < pending.length; i += batchSize) {
    signal.throwIfAborted();
    const batch = pending.slice(i, i + batchSize);
    const results = await Promise.allSettled(batch.map(async item => {
      const pokemon = mapPokemon(await request<PokemonApi>(item.url));
      signal.throwIfAborted();
      onPokemon(pokemon, item.url);
    }));
    failed += results.filter(result => result.status === 'rejected').length;
  }
  return failed;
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
