const lista = document.querySelector('.cards');
const contador = document.querySelector('.count');
const modelo = document.querySelector('#modelo-card');
const buscaPrincipal = document.querySelector('#busca');
const buscaFiltro = document.querySelector('#busca-filtro');
const painelFiltros = document.querySelector('.filter-panel');
const dialog = document.querySelector('.character-dialog');

let personagens = [];
let categoriaAtual = 'Todos';
let vilaAtual = 'Todos';
let claAtual = 'Todos';
let tipoAtual = 'Todos';
const favoritos = new Set();

function criarCard(personagem) {
  const card = modelo.content.cloneNode(true);
  const elemento = card.querySelector('.character-card');
  const imagem = card.querySelector('img');
  imagem.src = personagem.imagem;
  imagem.alt = `Retrato de ${personagem.nome}`;
  card.querySelector('h2').textContent = personagem.nome;
  card.querySelector('.vila').textContent = personagem.vila;

  elemento.addEventListener('click', () => abrirDetalhes(personagem));
  elemento.addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter' || evento.key === ' ') {
      evento.preventDefault();
      abrirDetalhes(personagem);
    }
  });
  return card;
}

function aplicarFiltros() {
  const texto = buscaPrincipal.value.trim().toLowerCase();
  const textoFiltro = buscaFiltro.value.trim().toLowerCase();
  const termo = texto || textoFiltro;

  const filtrados = personagens.filter((personagem) => {
    const correspondeTexto = !termo
      || personagem.nome.toLowerCase().includes(termo)
      || personagem.vila.toLowerCase().includes(termo)
      || personagem.cla.toLowerCase().includes(termo);

    const correspondeCategoria = categoriaAtual === 'Todos'
      || (categoriaAtual === 'Outros' && !['Protagonistas', 'Akatsuki'].includes(personagem.categoria))
      || personagem.categoria === categoriaAtual;

    const correspondeVila = vilaAtual === 'Todos'
      || (vilaAtual === 'Outras' && personagem.vila !== 'Vila da Folha' && personagem.vila !== 'Vila da Areia')
      || personagem.vila === vilaAtual;

    const correspondeCla = claAtual === 'Todos'
      || (claAtual === 'Outros' && !['Uchiha', 'Hyuga'].includes(personagem.cla))
      || personagem.cla === claAtual;

    const correspondeTipo = tipoAtual === 'Todos'
      || (tipoAtual === 'Outros' && !['Jinchuuriki', 'Sannin'].includes(personagem.tipo))
      || personagem.tipo === tipoAtual;

    return correspondeTexto && correspondeCategoria && correspondeVila && correspondeCla && correspondeTipo;
  });

  lista.replaceChildren(...filtrados.map(criarCard));
  contador.textContent = filtrados.length === 1
    ? '1 personagem encontrado'
    : `${filtrados.length} personagens encontrados`;
}

function abrirDetalhes(personagem) {
  dialog.querySelector('.dialog-cover img').src = personagem.imagem;
  dialog.querySelector('.dialog-cover img').alt = `Retrato de ${personagem.nome}`;
  dialog.querySelector('.dialog-content h2').textContent = personagem.nome;
  dialog.querySelector('.dialog-meta').textContent = `${personagem.vila} · ${personagem.tipo}`;
  dialog.querySelector('.idade').textContent = `${personagem.idade} anos`;
  dialog.querySelector('.altura').textContent = personagem.altura;
  dialog.querySelector('.peso').textContent = personagem.peso;
  dialog.querySelector('.cla').textContent = personagem.cla;
  dialog.querySelector('.descricao').textContent = personagem.descricao;
  dialog.querySelector('.dialog-tags').replaceChildren(
    Object.assign(document.createElement('span'), { textContent: personagem.tipo }),
  );
  const favorito = dialog.querySelector('.dialog-favorite');
  favorito.textContent = favoritos.has(personagem.id)
    ? '♥ Remover dos favoritos'
    : '♡ Adicionar aos favoritos';
  favorito.onclick = () => {
    if (favoritos.has(personagem.id)) {
      favoritos.delete(personagem.id);
      favorito.textContent = '♡ Adicionar aos favoritos';
    } else {
      favoritos.add(personagem.id);
      favorito.textContent = '♥ Remover dos favoritos';
    }
  };
  dialog.showModal();
}

async function carregarPersonagens() {
  contador.textContent = 'Carregando...';
  try {
    const resposta = await fetch('/personagens');
    if (!resposta.ok) {
      throw new Error(`Erro ${resposta.status}`);
    }
    personagens = await resposta.json();
    aplicarFiltros();
  } catch (erro) {
    console.error(erro);
    contador.textContent = 'Não foi possível carregar os personagens.';
  }
}

buscaPrincipal.addEventListener('input', aplicarFiltros);

document.querySelectorAll('.category-tabs button').forEach((botao) => {
  botao.addEventListener('click', () => {
    document.querySelector('.category-tabs .active')?.classList.remove('active');
    botao.classList.add('active');
    categoriaAtual = botao.dataset.categoria;
    aplicarFiltros();
  });
});

document.querySelectorAll('.pills').forEach((grupo) => {
  grupo.addEventListener('click', (evento) => {
    const botao = evento.target.closest('button');
    if (!botao) return;
    grupo.querySelector('.active')?.classList.remove('active');
    botao.classList.add('active');

    if (grupo.dataset.filtroGrupo === 'vila') vilaAtual = botao.dataset.value;
    if (grupo.dataset.filtroGrupo === 'cla') claAtual = botao.dataset.value;
    if (grupo.dataset.filtroGrupo === 'tipo') tipoAtual = botao.dataset.value;
  });
});

document.querySelector('#filtros').addEventListener('submit', (evento) => {
  evento.preventDefault();
  aplicarFiltros();
  painelFiltros.classList.remove('open');
});

document.querySelector('.filter-button').addEventListener('click', () => painelFiltros.classList.add('open'));
document.querySelector('.menu-button').addEventListener('click', () => painelFiltros.classList.add('open'));
document.querySelector('.close-filters').addEventListener('click', () => painelFiltros.classList.remove('open'));
dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());

dialog.addEventListener('click', (evento) => {
  if (evento.target === dialog) dialog.close();
});

document.querySelectorAll('.mobile-nav button').forEach((botao) => {
  botao.addEventListener('click', () => {
    document.querySelector('.mobile-nav .active')?.classList.remove('active');
    botao.classList.add('active');
  });
});

carregarPersonagens();
