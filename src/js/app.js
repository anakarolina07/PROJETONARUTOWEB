const lista = document.querySelector('.cards');
const contador = document.querySelector('.count');
const modelo = document.querySelector('#modelo-card');
const formulario = document.querySelector('.filters form');

function criarCard(livro) {
  const item = modelo.content.cloneNode(true);
  const capa = item.querySelector('img');
  capa.src = livro.capa;
  capa.alt = `Capa de ${livro.titulo}`;
  item.querySelector('h3').textContent = livro.titulo;
  item.querySelector('.autor').textContent = livro.autor;
  item.querySelector('.info').textContent = `${livro.genero} · ${livro.ano}`;
  return item;
}

function renderizar(livros) {
  lista.replaceChildren(...livros.map(criarCard));
  if (livros.length === 0) {
    contador.textContent = 'Nenhum livro encontrado';
  } else if (livros.length === 1) {
    contador.textContent = '1 livro encontrado';
  } else {
    contador.textContent = `${livros.length} livros encontrados`;
  }
}

async function carregarLivros(url = '/livros') {
  contador.textContent = 'Carregando...';
  try {
    const resposta = await fetch(url);
    if (!resposta.ok) {
      throw new Error(`Erro ${resposta.status}`);
    }
    const livros = await resposta.json();
    renderizar(livros);
  } catch (erro) {
    console.error(erro);
    contador.textContent = 'Não foi possível carregar os livros.';
  }
}

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const parametros = new URLSearchParams();
  const busca = formulario.elements.q.value.trim();
  const genero = formulario.elements.genero.value;

  if (busca) {
    parametros.set('q', busca);
  }
  if (genero) {
    parametros.set('genero', genero);
  }

  const query = parametros.toString();
  carregarLivros(query ? `/livros?${query}` : '/livros');
});

carregarLivros();
