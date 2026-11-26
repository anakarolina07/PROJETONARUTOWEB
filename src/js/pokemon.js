const formulario = document.querySelector('form');
const resultado = document.querySelector('.cards');
const mensagem = document.querySelector('.count');
const modelo = document.querySelector('#modelo-pokemon');

function criarCard(pokemon) {
  const card = modelo.content.cloneNode(true);
  const imagem = card.querySelector('img');
  imagem.src = pokemon.imagem;
  imagem.alt = pokemon.nome;
  card.querySelector('h3').textContent = pokemon.nome;
  card.querySelector('.tipos').textContent = pokemon.tipos;
  return card;
}

async function buscarPokemon(nome) {
  mensagem.textContent = 'Buscando...';
  resultado.replaceChildren();
  try {
    const resposta = await fetch(`https://pokeapi.co/api/v2/pokemon/${nome}`);
    if (resposta.status === 404) {
      mensagem.textContent = 'Pokémon não encontrado.';
      return;
    }
    if (!resposta.ok) {
      throw new Error(`Erro ${resposta.status}`);
    }
    const dados = await resposta.json();
    const pokemon = {
      nome: dados.name,
      imagem: dados.sprites.front_default,
      tipos: dados.types.map((tipo) => tipo.type.name).join(', '),
    };
    mensagem.textContent = '';
    resultado.replaceChildren(criarCard(pokemon));
  } catch (erro) {
    console.error(erro);
    mensagem.textContent = 'Não foi possível consultar a PokéAPI.';
  }
}

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const nome = formulario.elements.nome.value.trim().toLowerCase();
  buscarPokemon(nome);
});
