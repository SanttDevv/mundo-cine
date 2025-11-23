document.addEventListener('DOMContentLoaded', () => {
    const cardContainer = document.querySelector(".card-container");
    const campoBusca = document.getElementById("caixa-busca");
    const telaInicial = document.getElementById("tela-inicial");
    const sidebar = document.getElementById("sidebar-categorias");
    const listaCategorias = document.getElementById("lista-categorias");
    const categoriasToggle = document.getElementById("categorias-toggle");
    const categoriasContent = document.getElementById("categorias-content");
    const menuToggle = document.getElementById("menu-toggle");
    const fecharSidebar = document.getElementById("fechar-sidebar");
    const overlay = document.getElementById("overlay");
    let filmes = [];
    const themeSwitch = document.getElementById("theme-switch"); // Pega o botão de tema

    // Carrega os dados do JSON assim que a página é carregada
    async function carregarDados() {
        try {
            const resposta = await fetch("data.json");
            filmes = await resposta.json();
            gerarListaCategorias();
            console.log("Dados dos filmes carregados com sucesso!");
        } catch (error) {
            console.error("Falha ao buscar dados:", error);
            cardContainer.innerHTML = "<p>Ocorreu um erro ao carregar os filmes.</p>";
        }
    }

    function gerarListaCategorias() {
        // Pega todas as categorias de todos os filmes e remove duplicadas
        const todasCategorias = filmes.flatMap(filme => filme.categorias);
        const categoriasUnicas = [...new Set(todasCategorias)];
        categoriasUnicas.sort(); // Ordena alfabeticamente

        listaCategorias.innerHTML = ''; // Limpa a lista

        // Adiciona "Tela Inicial"
        const itemTelaInicial = document.createElement('li');
        itemTelaInicial.textContent = 'Tela inicial';
        itemTelaInicial.classList.add('active'); // Começa como ativo
        itemTelaInicial.addEventListener('click', () => {
            telaInicial.style.display = 'flex';
            cardContainer.innerHTML = ""; // Limpa os cards
            atualizarItemAtivo(itemTelaInicial);
            fecharMenu();
        });
        listaCategorias.appendChild(itemTelaInicial);

        // Adiciona "A-Z (Todos)"
        const itemTodos = document.createElement('li');
        itemTodos.textContent = 'A-Z (Todos)';
        itemTodos.addEventListener('click', () => {
            telaInicial.style.display = 'none';
            const filmesOrdenados = [...filmes].sort((a, b) => a.nome.localeCompare(b.nome));
            renderizarCards(filmesOrdenados);
            atualizarItemAtivo(itemTodos);
            fecharMenu();
        });
        listaCategorias.appendChild(itemTodos);

        // Cria um item de lista para cada categoria
        categoriasUnicas.forEach(categoria => {
            const item = document.createElement('li');
            item.textContent = categoria;
            item.addEventListener('click', () => {
                telaInicial.style.display = 'none';
                const filmesFiltrados = filmes.filter(filme => 
                    filme.categorias.includes(categoria)
                );
                renderizarCards(filmesFiltrados);
                atualizarItemAtivo(item);
                fecharMenu();
            });
            listaCategorias.appendChild(item);
        });
    }

    function fecharMenu() {
        sidebar.classList.remove('open');
        overlay.classList.remove('visible');
    }

    function renderizarCards(dadosParaRenderizar) {
        cardContainer.innerHTML = ""; // Limpa os cards existentes

        if (dadosParaRenderizar.length === 0) {
            cardContainer.innerHTML = '<p style="text-align: center; color: var(--tertiary-color); font-size: 1.2rem;">Nenhum filme encontrado para sua busca.</p>';
            return;
        }

        dadosParaRenderizar.forEach((filme, index) => {
            let article = document.createElement("article");
            article.classList.add("card");
            article.style.animationDelay = `${index * 100}ms`;

            const googleSearchUrl = `https://www.google.com/search?q=${encodeURIComponent(filme.nome + " filme")}`;

            article.innerHTML = ` 
                <img src="${filme.imagem}" alt="Capa do filme ${filme.nome}">
                <div class="card-content">
                    <h2>${filme.nome}</h2>
                    <p><strong>${filme.diretor}</strong></p>
                    <p>${filme.descricao}</p>
                    <a href="${googleSearchUrl}" target="_blank">Saiba mais</a>
                </div>
            `;
            cardContainer.appendChild(article);
        });
    }

    function atualizarItemAtivo(itemClicado) {
        // Remove a classe 'active' de todos os botões
        document.querySelectorAll('#lista-categorias li').forEach(item => {
            item.classList.remove('active');
        });
        // Adiciona a classe 'active' apenas no botão clicado
        itemClicado.classList.add('active');
    }

    // --- Event Listeners para o Menu ---
    menuToggle.addEventListener('click', () => {
        sidebar.classList.add('open');
        overlay.classList.add('visible');
    });

    fecharSidebar.addEventListener('click', fecharMenu);
    overlay.addEventListener('click', fecharMenu);

    categoriasToggle.addEventListener('click', () => {
        categoriasToggle.classList.toggle('active');
        const content = categoriasContent;
        content.style.maxHeight = content.style.maxHeight ? null : `${content.scrollHeight}px`;
    });

    // Evento de 'input' para busca dinâmica
    campoBusca.addEventListener('input', (e) => {
        const termoBusca = e.target.value.toLowerCase().trim();

        if (termoBusca) {
            // Esconde a tela inicial e mostra os resultados da busca
            telaInicial.style.display = 'none'; // Esconde a tela inicial
            const filmesFiltrados = filmes.filter(filme =>
                filme.nome.toLowerCase().includes(termoBusca) ||
                filme.diretor.toLowerCase().includes(termoBusca) ||
                filme.descricao.toLowerCase().includes(termoBusca) ||
                filme.categorias.some(cat => cat.toLowerCase().includes(termoBusca))
            );
            renderizarCards(filmesFiltrados);
        } else {
            // Se a busca estiver vazia, volta para a tela inicial
            telaInicial.style.display = 'flex'; // Mostra a tela inicial
            cardContainer.innerHTML = ""; // Limpa os resultados da busca
        }
    });

    // --- Event Listener para o Botão de Tema ---
    themeSwitch.addEventListener('click', () => {
        document.body.classList.toggle('lightmode');
    });


    // Inicia o carregamento dos dados
    carregarDados();
});