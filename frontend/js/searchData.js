// Pesquisa do header. Existem dois campos (desktop e menu móvel); cada um
// mostra os resultados na sua própria caixa. A comparação ignora acentos e
// maiúsculas ("saude" encontra "Saúde").
window.SEARCH_DATA = [
  { title: "Grupo Unione", url: "/grupo" },
  { title: "O Grupo - Sobre", url: "/grupo#sobre" },
  { title: "O Grupo - História", url: "/grupo#historia" },
  { title: "O Grupo - Missão", url: "/grupo#missao" },
  { title: "O Grupo - Visão", url: "/grupo#missao" },
  { title: "O Grupo - Valores", url: "/grupo#missao" },
  { title: "Empresas", url: "/empresas" },
  { title: "Corpo e Mente", url: "/empresas/corpo-e-mente" },
  { title: "Fibra", url: "/empresas/fibra" },
  { title: "Okukulanaua", url: "/empresas/okukulanaua" },
  { title: "Quavi", url: "/empresas/quavi" },
  { title: "Unione", url: "/empresas/unione" },
  { title: "MBT Energia", url: "/empresas/mbt" },
  { title: "Kalanaua", url: "/empresas/kalanaua" },
  { title: "Infraone", url: "/empresas/infraone" },
  { title: "Metalangol", url: "/empresas/metalangol" },
  { title: "Mater", url: "/empresas/mater" },
  { title: "Tecnology", url: "/empresas/tecnology" },
  { title: "Áreas de Negócios", url: "/areas-negocios" },
  { title: "Empreendimentos", url: "/empreendimentos" },
  { title: "Investidores", url: "/investidores" },
  { title: "Contactos", url: "/contactos" },
  { title: "Saúde", url: "/areas-negocios#saude" },
  { title: "Telecomunicações", url: "/areas-negocios#telecomunicacoes" },
  { title: "Ensino", url: "/areas-negocios#ensino" },
  { title: "Agropecuária", url: "/areas-negocios#agropecuaria" },
  { title: "Consultoria e Gestão", url: "/areas-negocios#consultoria" },
  { title: "Energia", url: "/areas-negocios#energia" },
  { title: "Hotelaria e Turismo", url: "/areas-negocios#hotelaria" },
  { title: "Construção Civil", url: "/areas-negocios#construcao" },
  { title: "Metalomecânica", url: "/areas-negocios#metalomecanica" },
  { title: "Carpintaria", url: "/areas-negocios#carpintaria" },
  { title: "Indústria Mecânica", url: "/areas-negocios#industria-mecanica" },
  { title: "Mensagem do CEO", url: "/grupo#mensagem-ceo" },
  { title: "POLIS - Polo de Desenvolvimento da Humpata", url: "/#polis" },
  { title: "Política de Privacidade", url: "/privacidade" },
  // Adicione mais conforme necessário
];

document.addEventListener("DOMContentLoaded", function () {
  const normalise = (txt) => txt.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const inputs = document.querySelectorAll('.search-input');

  inputs.forEach(function (searchInput) {
    const container = searchInput.closest('.search-top, .search-menu') || searchInput.parentElement;
    let searchBox = container.querySelector('.search-box');
    if (!searchBox) {
      searchBox = document.createElement('div');
      searchBox.className = 'search-box';
      container.appendChild(searchBox);
    }
    searchInput.setAttribute('aria-label', 'Pesquisar no site');

    searchInput.addEventListener('input', function () {
      const query = normalise(searchInput.value.trim());
      searchBox.innerHTML = '';
      if (query.length < 2) return;

      const results = window.SEARCH_DATA.filter(item => normalise(item.title).includes(query));
      if (results.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'search-result';
        empty.textContent = 'Nenhum resultado encontrado.';
        searchBox.appendChild(empty);
      } else {
        results.forEach(item => {
          const link = document.createElement('a');
          link.className = 'search-result';
          link.href = item.url;
          link.textContent = item.title;
          searchBox.appendChild(link);
        });
      }
      searchBox.style.display = 'block';
    });

    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        const first = searchBox.querySelector('a.search-result');
        if (first) window.location.href = first.href;
      }
    });
  });

  // Esc fecha a pesquisa aberta.
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      const open = document.querySelector('.search-conteiner.active');
      if (open) open.classList.remove('active');
    }
  });
});
