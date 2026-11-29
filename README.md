# DexLab — Front-end responsivo da Pokédex (protótipo de alta fidelidade)

**Disciplina:** Tecnologia para Frontend Avançado — UNIESP, 2026.2  
**Responsável por este módulo de UI:** José Victhor Cavalcante Lima  
**Equipe:** inserir os nomes completos dos integrantes antes da entrega. Contribuições individuais disponíveis no histórico de branches e Pull Requests.

## Entregas e rotas

| Rota | Tela | O que foi preparado |
| --- | --- | --- |
| `/pokedex` | Catálogo | Busca visual, filtros por tipo, grade de cards, ordenação, paginação, seleção, estatísticas e detalhes |
| `/sobre` | Sobre | Objetivo, contexto, proposta, metodologia e identidade do produto |
| `/guia-visual` | Design system | Paleta, tipografia, botões e princípios de interface |

A interface baseia-se em duas referências trazidas pelo responsável: Pokédex vermelha em formato de dispositivo e um catálogo claro com painel lateral de filtros e ficha de detalhes. A aplicação usa **React, TypeScript, Vite, React Router e MUI**.

## Estado atual da aplicação

- A página `/pokedex` consulta os **primeiros 60 Pokémon** diretamente na PokéAPI (via `src/services/pokeapi.ts`).
- Os filtros, busca por nome/número, ordenação e paginação funcionam sobre **esses 60 Pokémon carregados**, não sobre toda a base da API.
- O modal exibe detalhes e busca descrição/habitat no endpoint de espécies quando necessário.
- O chatbot de Victor está integrado em `src/chatbot/` e aparece sobre o layout existente.
- No modo padrão, o assistente responde perguntas objetivas sobre Pokémon consultando a PokéAPI, sem chave. Esse modo **não é um chatbot generativo**.
- O backend Java/Spring Boot em `server/pokedex` permite usar um chatbot generativo via Groq, sujeito a chave válida, servidor iniciado e conexão de rede.

## Executar o projeto

```bash
npm install
npm run dev
```

Use o endereço que o Vite imprimir (por exemplo, `http://localhost:5173/pokedex`; se a porta estiver ocupada, pode ser `5174` ou `5175`). Confira `npm run build` antes de entregar.

### Chatbot básico (sem chave)

O comportamento padrão faz consultas reais à PokéAPI. Exemplos: `Qual é o tipo do Pikachu?`, `Pokémon 25`, `Qual a altura do Charizard?`. A resposta exige internet; perguntas livres fora desse formato recebem orientações de uso ou mensagem de não encontrado.

### Chatbot generativo (opcional)

1. No backend, configure a variável de ambiente `GROQ_API_KEY` no **seu próprio computador**; nunca publique a chave em arquivos versionados.
2. Em outro terminal, rode `cd server/pokedex && ./mvnw spring-boot:run` (requer Java compatível com o `pom.xml`).
3. Na raiz do frontend, crie um arquivo local `.env.local` com `VITE_CHAT_USE_MOCK=false` e `VITE_CHAT_API_URL=http://localhost:8080`.
4. Reinicie o Vite e teste o envio de uma mensagem. Se a porta do frontend for alterada, confira `CORS_ALLOWED_ORIGINS` no backend.

O modo generativo depende do serviço Groq; não foi validado automaticamente neste repositório.

## Responsividade e UX

- Desktop grande: três painéis (filtros, catálogo, ficha Pokémon).
- Notebook/tablet: dois painéis, ficha de detalhes reposicionada abaixo do catálogo.
- Celular: filtros recolhíveis, cards em duas colunas, detalhes em sequência vertical.
- Acessibilidade básica: labels, foco visível, botões semânticos, alternativas textuais e respeito à preferência de movimento reduzido.

## Histórico das três fases do trabalho

- **01 — Wireframe / estrutura:** catálogo com áreas de busca, filtro, cards e detalhes.
- **02 — MVP visual:** três rotas, componentes reutilizáveis e dados mockados.
- **03 — Alta fidelidade:** superfícies claras, cores por tipo, grid adaptativo, estados visuais e ficha com estatísticas.

Essas fases descrevem a evolução do design; não representam três implementações separadas do produto.

## Git

```bash
git checkout -b feat/ui-pokedex-responsiva
git add .
git commit -m "feat: implementa interface responsiva da pokedex"
git push -u origin feat/ui-pokedex-responsiva
```

O professor exige que cada integrante trabalhe na sua própria branch; a integração e apresentação final são responsabilidades coletivas. Todos devem compreender o código antes da apresentação.

## Avisos

Projeto acadêmico não oficial, sem afiliação à Nintendo, Game Freak ou The Pokémon Company. Personagens e nomes pertencem aos respectivos titulares. Ilustrações carregadas externamente de `PokeAPI/sprites`.


## Atualização

Documentação revisada para a entrega acadêmica da disciplina Tecnologia para Frontend Avançado — UNIESP.