import { useMemo, useState } from 'react';
import { Modal } from '@mui/material';
import { allTypes, samplePokemon, typeGlyphs, typeLabels, type Pokemon, type PokemonType } from '../data/pokemon';
import { artworkUrl } from '../data/pokemon';
import { TypeBadge } from './TypeBadge';

type Props = {
  pokemon: Pokemon;
  aberto: boolean;
  aoFechar: () => void;
  aoTrocar: (pokemon: Pokemon) => void;
};

const TITULO_ID = 'pdm-title';
const DESCRICAO_ID = 'pdm-description';
const estatLabels = ['HP', 'Ataque', 'Defesa', 'At. Esp.', 'Def. Esp.', 'Velocidade'];
const estatCores = ['#73B995', '#E9B766', '#70A9D9', '#A58DDD', '#64BFC7', '#E67C91'];
const mesmosTipos = (a: PokemonType[], b: PokemonType[]) => a.length === b.length && a.every((t, i) => t === b[i]);

function MiniCard({ pokemon, selecionado, aoClicar }: { pokemon: Pokemon; selecionado: boolean; aoClicar: (pokemon: Pokemon) => void }) {
  return (
    <button
      type="button"
      className={`pokemon-mini-card ${selecionado ? 'is-selected' : ''}`}
      aria-label={`Selecionar ${pokemon.name}, número ${pokemon.id}`}
      aria-pressed={selecionado}
      onClick={() => aoClicar(pokemon)}
    >
      <span className="mini-number">#{String(pokemon.id).padStart(3, '0')}</span>
      <img src={artworkUrl(pokemon.id)} alt="" loading="lazy" onError={e => { e.currentTarget.style.opacity = '0'; }} />
      <strong className="mini-name">{pokemon.name}</strong>
    </button>
  );
}

function Detalhes({ pokemon }: { pokemon: Pokemon }) {
  return (
    <section className="pdm-feature" aria-label={`Detalhes de ${pokemon.name}`}>
      <div className="detail-header">
        <div>
          <span className="detail-overline">REGISTRO POKÉDEX</span>
          <h2 id={TITULO_ID}><span>#{String(pokemon.id).padStart(3, '0')}</span> {pokemon.name}</h2>
        </div>
        <span className="detail-diamond">✦</span>
      </div>
      <div className="detail-hero">
        <div className="detail-orbit" />
        <img src={artworkUrl(pokemon.id)} alt={`Ilustração de ${pokemon.name}`} onError={e => { e.currentTarget.style.opacity = '0'; }} />
        <span className="detail-index">Nº {String(pokemon.id).padStart(3, '0')}</span>
      </div>
      <div className="detail-types">
        {pokemon.types.map(tipo => <TypeBadge key={tipo} tipo={tipo} />)}
      </div>
      <p className="detail-description" id={DESCRICAO_ID}>{pokemon.description}</p>
      <div className="detail-section-heading"><span>◈</span><h3>Estatísticas base</h3></div>
      <div className="stat-list">
        {pokemon.stats.map((valor, i) => (
          <div className="stat-row" key={estatLabels[i]}>
            <span>{estatLabels[i]}</span>
            <div className="stat-track"><div style={{ width: `${Math.min(100, valor / 160 * 100)}%`, background: estatCores[i] }} /></div>
            <strong>{valor}</strong>
          </div>
        ))}
      </div>
      <div className="detail-measures">
        <div><span>↕ ALTURA</span><strong>{pokemon.height.toLocaleString('pt-BR')} m</strong></div>
        <div><span>◈ PESO</span><strong>{pokemon.weight.toLocaleString('pt-BR')} kg</strong></div>
      </div>
      <div className="detail-section-heading"><span>⌖</span><h3>Habitat</h3></div>
      <div className="habitat-box">
        <span className="habitat-icon">♧</span>
        <div><strong>Onde encontrar</strong><p>{pokemon.habitat}</p></div>
      </div>
      <div className="detail-nav">
        <button type="button" disabled aria-label="Pokémon anterior">← Anterior</button>
        <button type="button" disabled aria-label="Próximo Pokémon">Próximo →</button>
      </div>
      <p className="detail-disclaimer">Dados ilustrativos para demonstração da interface. A integração com a PokéAPI ficará com a equipe.</p>
    </section>
  );
}

export function PokemonModal({ pokemon, aberto, aoFechar, aoTrocar }: Props) {
  const [tiposAtivos, setTiposAtivos] = useState<PokemonType[]>([pokemon.types[0]]);
  const [tiposRascunho, setTiposRascunho] = useState<PokemonType[]>([pokemon.types[0]]);
  const [painelAberto, setPainelAberto] = useState(false);

  const contagemPorTipo = useMemo(() => {
    const contagem = {} as Record<PokemonType, number>;
    allTypes.forEach(tipo => { contagem[tipo] = samplePokemon.filter(p => p.types.includes(tipo)).length; });
    return contagem;
  }, []);

  const visiveis = useMemo(
    () => samplePokemon.filter(p => tiposAtivos.some(tipo => p.types.includes(tipo))),
    [tiposAtivos],
  );

  const garantirVisivel = (tipos: PokemonType[]) => {
    const lista = samplePokemon.filter(p => tipos.some(tipo => p.types.includes(tipo)));
    if (lista.length && !lista.some(p => p.id === pokemon.id)) aoTrocar(lista[0]);
  };

  const abrirPainel = () => {
    setTiposRascunho(tiposAtivos);
    setPainelAberto(true);
  };

  const alternarTipo = (tipo: PokemonType) => {
    setTiposRascunho(atual => atual.includes(tipo) ? atual.filter(t => t !== tipo) : [...atual, tipo]);
  };

  const aplicarFiltros = () => {
    if (tiposRascunho.length === 0) return;
    if (!mesmosTipos(tiposAtivos, tiposRascunho)) {
      setTiposAtivos(tiposRascunho);
      garantirVisivel(tiposRascunho);
    }
    setPainelAberto(false);
  };

  const removerTipo = (tipo: PokemonType) => {
    if (tiposAtivos.length === 1) return;
    const novos = tiposAtivos.filter(t => t !== tipo);
    setTiposAtivos(novos);
    setTiposRascunho(atual => painelAberto ? atual.filter(t => t !== tipo) : atual);
    garantirVisivel(novos);
  };

  return (
    <Modal open={aberto} onClose={aoFechar} slotProps={{ backdrop: { className: 'pdm-backdrop' } }}>
      <div className="pdm-dialog" role="dialog" aria-modal="true" aria-labelledby={TITULO_ID} aria-describedby={DESCRICAO_ID}>
        <button type="button" className="pdm-close" onClick={aoFechar} aria-label="Fechar detalhes">✕</button>
        <div className="pdm-body">
          <aside className="pdm-side" aria-label="Categorias por tipo">
            <div className="pdm-side-heading">
              <span>Categorias</span>
              <button
                type="button"
                className="pdm-filter-toggle"
                aria-expanded={painelAberto}
                aria-controls="pdm-category-panel"
                onClick={painelAberto ? () => setPainelAberto(false) : abrirPainel}
              >
                {painelAberto ? 'Fechar categorias' : 'Selecionar categorias'}
              </button>
            </div>

            <div className="pdm-applied" aria-label="Categorias aplicadas">
              {tiposAtivos.map(tipo => (
                <span key={tipo} className="pdm-tag">
                  <span className="pdm-tag-label">{typeLabels[tipo]}</span>
                  <button
                    type="button"
                    className="pdm-tag-remove"
                    aria-label={`Remover categoria ${typeLabels[tipo]}`}
                    disabled={tiposAtivos.length === 1}
                    onClick={() => removerTipo(tipo)}
                  >×</button>
                </span>
              ))}
            </div>

            {painelAberto && (
              <div id="pdm-category-panel" className="pdm-category-panel">
                <div className="pdm-panel-help">Selecione uma ou mais categorias.</div>
                <div className="pdm-categories">
                  {allTypes.map(tipo => {
                    const contagem = contagemPorTipo[tipo];
                    const desativado = contagem === 0;
                    const ativo = tiposRascunho.includes(tipo);
                    return (
                      <button
                        key={tipo}
                        type="button"
                        className={`pdm-category${ativo ? ' is-active' : ''}`}
                        disabled={desativado}
                        aria-pressed={ativo}
                        onClick={() => alternarTipo(tipo)}
                      >
                        <span className="pdm-category-glyph">{typeGlyphs[tipo]}</span>
                        <span className="pdm-category-name">{typeLabels[tipo]}</span>
                        <span className="pdm-category-count">{contagem}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="pdm-panel-actions">
                  <button type="button" className="pdm-panel-done" disabled={tiposRascunho.length === 0} onClick={aplicarFiltros}>Concluir</button>
                </div>
              </div>
            )}

            <div className="pdm-side-heading"><span>Resultados</span><small>{visiveis.length} Pokémon</small></div>
            <div className="pdm-minicards">
              {visiveis.map(p => (
                <MiniCard key={p.id} pokemon={p} selecionado={p.id === pokemon.id} aoClicar={aoTrocar} />
              ))}
            </div>
          </aside>
          <div className="pdm-main">
            <Detalhes pokemon={pokemon} />
          </div>
        </div>
      </div>
    </Modal>
  );
}