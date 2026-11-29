import { getPokemon } from '../services/pokeapi';
import { typeLabels, type PokemonType } from '../data/pokemon';
import type { ChatMessage } from './types';

/**
 * Assistente básico com dados reais da PokéAPI, sem necessidade de chave.
 * Para respostas generativas, configure o backend Groq e VITE_CHAT_USE_MOCK=false.
 */
export async function sendMockMessage(
  message: string,
  _history: ChatMessage[],
): Promise<string> {
  const normalized = message.toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 -]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!normalized || /^(oi|ola|bom dia|boa tarde|boa noite|ajuda|help)$/.test(normalized)) {
    return 'Oi! Sou o assistente da Pokédex. Pergunte, por exemplo: "Qual é o tipo do Pikachu?", "Me fale sobre Charizard" ou "Pokémon 25".';
  }

  const number = normalized.match(/\b\d{1,4}\b/)?.[0];
  const ignored = new Set([
    'qual', 'quais', 'quem', 'como', 'onde', 'quando', 'sobre', 'fale', 'falar',
    'diga', 'conte', 'informacoes', 'dados', 'me', 'do', 'da', 'de', 'o',
    'a', 'os', 'as', 'um', 'uma', 'e', 'eh', 'tipo', 'tipos', 'peso', 'altura',
    'habilidade', 'habilidades', 'pokemon', 'pokemons', 'numero', 'n', 'tem',
    'quanto', 'qual', 'sao', 'é', 'seu', 'sua', 'estatisticas', 'stats',
  ]);
  const tokens = normalized.split(' ').filter(token => token && !ignored.has(token));
  const name = [...tokens].reverse().find(token => /^[a-z][a-z0-9-]*$/.test(token));
  const identifier = number ?? name;

  if (!identifier) {
    return 'Posso consultar Pokémon pelo nome ou número. Experimente "Pikachu", "Bulbasaur", "tipo do Squirtle" ou "Pokémon 25".';
  }

  try {
    const pokemon = await getPokemon(identifier);
    const pokemonName = pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1);
    const types = pokemon.types.map(item =>
      typeLabels[item.type.name as PokemonType] ?? item.type.name
    ).join(' e ');
    const abilities = pokemon.abilities?.map(item => item.ability.name.replace(/-/g, ' ')).join(', ')
      ?? 'não informadas';
    const statNames: Record<string, string> = {
      hp: 'HP', attack: 'Ataque', defense: 'Defesa',
      'special-attack': 'Ataque especial', 'special-defense': 'Defesa especial',
      speed: 'Velocidade',
    };
    const stats = pokemon.stats
      .map(item => `${statNames[item.stat.name] ?? item.stat.name}: ${item.base_stat}`)
      .join('; ');

    if (/\b(tipo|tipos)\b/.test(normalized)) {
      return `${pokemonName} é do tipo ${types}.`;
    }
    if (/\b(peso|pesa)\b/.test(normalized)) {
      return `${pokemonName} pesa ${(pokemon.weight / 10).toLocaleString('pt-BR')} kg.`;
    }
    if (/\b(altura|alto|mede)\b/.test(normalized)) {
      return `${pokemonName} mede ${(pokemon.height / 10).toLocaleString('pt-BR')} m.`;
    }
    if (/\b(habilidade|habilidades)\b/.test(normalized)) {
      return `Habilidades de ${pokemonName}: ${abilities}.`;
    }
    if (/\b(estatisticas|stats|status|ataque|defesa|velocidade|hp)\b/.test(normalized)) {
      return `Estatísticas de ${pokemonName}: ${stats}.`;
    }

    return `${pokemonName} (#${pokemon.id}) é do tipo ${types}. Mede ${(pokemon.height / 10).toLocaleString('pt-BR')} m e pesa ${(pokemon.weight / 10).toLocaleString('pt-BR')} kg. Suas habilidades são: ${abilities}. Os dados vieram da PokéAPI.`;
  } catch (error) {
    if (error instanceof Error && /HTTP 404/.test(error.message)) {
      return `Não encontrei o Pokémon "${identifier}". Tente outro nome ou número, como "Pikachu" ou "25".`;
    }
    throw new Error('Não consegui consultar a PokéAPI agora. Verifique a conexão e tente novamente.');
  }
}
