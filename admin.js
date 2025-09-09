// Variáveis globais
let produtos = JSON.parse(localStorage.getItem('pdv_produtos')) || [];
let produtoEditando = null;

// Inicializar o painel
function inicializarPainel() {
    carregarProdutos();
    atualizarEstatisticas();
    carregarCategorias();
    configurarEventos();
}

// Configurar eventos
function configurarEventos() {
    // Formulário
    document.getElementById('produtoForm').addEventListener('submit', salvarProduto);
    document.getElementById('btn-cancelar').addEventListener('click', cancelarEdicao);
    
    // Busca
    document.getElementById('searchInput').addEventListener('input', filtrarProdutos);
    document.getElementById('filterCategory').addEventListener('change', filtrarProdutos);
}

// Carregar produtos na tabela
function carregarProdutos() {
    const tbody = document.getElementById('productsTableBody');
    tbody.innerHTML = '';
    
    if (produtos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; padding: 20px;">Nenhum produto cadastrado</td></tr>';
        return;
    }
    
    produtos.forEach(produto => {
        const tr = document.createElement('tr');
        const status = getStatusEstoque(produto);
        
        tr.innerHTML = `
            <td>${produto.codigo}</td>
            <td>${produto.nome}</td>
            <td>${produto.categoria || '-'}</td>
            <td>R$ ${produto.preco.toFixed(2)}</td>
            <td class="${status.class}">${produto.estoque}</td>
            <td>${status.text}</td>
            <td>
                <button class="btn-action btn-edit" onclick="editarProduto(${produto.id})">✏️ Editar</button>
                <button class="btn-action btn-delete" onclick="solicitarExclusao(${produto.id})">🗑️ Excluir</button>
            </td>
        `;
        
        tbody.appendChild(tr);
    });
}

// Obter status do estoque
function getStatusEstoque(produto) {
    if (produto.estoque === 0) {
        return { text: 'Sem estoque', class: 'estoque-zero' };
    } else if (produto.estoque <= produto.estoqueMinimo) {
        return { text: 'Estoque baixo', class: 'estoque-baixo' };
    } else {
        return { text: 'Normal', class: '' };
    }
}

// Salvar produto (novo ou edição)
function salvarProduto(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const produtoId = document.getElementById('produtoId').value;
    
    const produto = {
        id: produtoId ? parseInt(produtoId) : Date.now(),
        codigo: document.getElementById('codigo').value,
        nome: document.getElementById('nome').value,
        categoria: document.getElementById('categoria').value,
        fornecedor: document.getElementById('fornecedor').value,
        preco: parseFloat(document.getElementById('preco').value),
        preco_custo: parseFloat(document.getElementById('preco_custo').value) || 0,
        quantidade: parseInt(document.getElementById('quantidade').value),
        estoque: parseInt(document.getElementById('quantidade').value),
        estoqueMinimo: parseInt(document.getElementById('estoque_minimo').value) || 5
    };
    
    if (produtoId) {
        // Editar produto existente
        const index = produtos.findIndex(p => p.id === parseInt(produtoId));
        if (index !== -1) {
            produtos[index] = produto;
        }
    } else {
        // Verificar se código já existe
        if (produtos.some(p => p.codigo === produto.codigo)) {
            alert('Já existe um produto com este código!');
            return;
        }
        produtos.push(produto);
    }
    
    salvarNoLocalStorage();
    resetarFormulario();
    carregarProdutos();
    atualizarEstatisticas();
    carregarCategorias();
    
    alert(produtoId ? 'Produto atualizado com sucesso!' : 'Produto adicionado com sucesso!');
}

// Editar produto
function editarProduto(id) {
    const produto = produtos.find(p => p.id === id);
    if (!produto) return;
    
    // Preencher formulário
    document.getElementById('produtoId').value = produto.id;
    document.getElementById('codigo').value = produto.codigo;
    document.getElementById('nome').value = produto.nome;
    document.getElementById('categoria').value = produto.categoria || '';
    document.getElementById('fornecedor').value = produto.fornecedor || '';
    document.getElementById('preco').value = produto.preco;
    document.getElementById('preco_custo').value = produto.preco_custo || '';
    document.getElementById('quantidade').value = produto.estoque;
    document.getElementById('estoque_minimo').value = produto.estoqueMinimo || 5;
    
    // Alterar UI para modo edição
    document.getElementById('form-title').textContent = 'Editar Produto';
    document.getElementById('btn-salvar').textContent = '💾 Salvar Alterações';
    document.getElementById('btn-cancelar').style.display = 'inline-block';
    document.getElementById('codigo').disabled = true;
    
    // Scroll para o formulário
    document.querySelector('.product-form').scrollIntoView({ behavior: 'smooth' });
}

// Cancelar edição
function cancelarEdicao() {
    resetarFormulario();
}

// Resetar formulário
function resetarFormulario() {
    document.getElementById('produtoForm').reset();
    document.getElementById('produtoId').value = '';
    document.getElementById('form-title').textContent = 'Adicionar Novo Produto';
    document.getElementById('btn-salvar').textContent = '➕ Adicionar Produto';
    document.getElementById('btn-cancelar').style.display = 'none';
    document.getElementById('codigo').disabled = false;
}

// Solicitar exclusão
function solicitarExclusao(id) {
    const produto = produtos.find(p => p.id === id);
    if (!produto) return;
    
    document.getElementById('modalProductName').textContent = produto.nome;
    document.getElementById('confirmModal').style.display = 'block';
    window.produtoParaExcluir = id;
}

// Confirmar exclusão
function confirmDelete() {
    if (window.produtoParaExcluir) {
        produtos = produtos.filter(p => p.id !== window.produtoParaExcluir);
        salvarNoLocalStorage();
        carregarProdutos();
        atualizarEstatisticas();
        closeModal();
        alert('Produto excluído com sucesso!');
    }
}

// Fechar modal
function closeModal() {
    document.getElementById('confirmModal').style.display = 'none';
    window.produtoParaExcluir = null;
}

// Filtrar produtos
function filtrarProdutos() {
    const termo = document.getElementById('searchInput').value.toLowerCase();
    const categoria = document.getElementById('filterCategory').value;
    
    let produtosFiltrados = produtos;
    
    if (termo) {
        produtosFiltrados = produtosFiltrados.filter(p => 
            p.nome.toLowerCase().includes(termo) || 
            p.codigo.toLowerCase().includes(termo)
        );
    }
    
    if (categoria) {
        produtosFiltrados = produtosFiltrados.filter(p => p.categoria === categoria);
    }
    
    const tbody = document.getElementById('productsTableBody');
    tbody.innerHTML = '';
    
    produtosFiltrados.forEach(produto => {
        const tr = document.createElement('tr');
        const status = getStatusEstoque(produto);
        
        tr.innerHTML = `
            <td>${produto.codigo}</td>
            <td>${produto.nome}</td>
            <td>${produto.categoria || '-'}</td>
            <td>R$ ${produto.preco.toFixed(2)}</td>
            <td class="${status.class}">${produto.estoque}</td>
            <td>${status.text}</td>
            <td>
                <button class="btn-action btn-edit" onclick="editarProduto(${produto.id})">✏️ Editar</button>
                <button class="btn-action btn-delete" onclick="solicitarExclusao(${produto.id})">🗑️ Excluir</button>
            </td>
        `;
        
        tbody.appendChild(tr);
    });
}

// Carregar categorias no filtro
function carregarCategorias() {
    const select = document.getElementById('filterCategory');
    const categorias = [...new Set(produtos.map(p => p.categoria).filter(Boolean))];
    
    // Manter a opção atual selecionada
    const selectedValue = select.value;
    select.innerHTML = '<option value="">Todas categorias</option>';
    
    categorias.forEach(categoria => {
        const option = document.createElement('option');
        option.value = categoria;
        option.textContent = categoria;
        select.appendChild(option);
    });
    
    // Restaurar seleção anterior se ainda existir
    if (categorias.includes(selectedValue)) {
        select.value = selectedValue;
    }
}

// Atualizar estatísticas
function atualizarEstatisticas() {
    const totalProdutos = produtos.length;
    const estoqueBaixo = produtos.filter(p => p.estoque > 0 && p.estoque <= p.estoqueMinimo).length;
    const semEstoque = produtos.filter(p => p.estoque === 0).length;
    
    document.getElementById('total-produtos').textContent = totalProdutos;
    document.getElementById('estoque-baixo').textContent = estoqueBaixo;
    document.getElementById('sem-estoque').textContent = semEstoque;
}

// Salvar no localStorage
function salvarNoLocalStorage() {
    localStorage.setItem('pdv_produtos', JSON.stringify(produtos));
}

// Inicializar quando carregar a página
document.addEventListener('DOMContentLoaded', inicializarPainel);

// Fechar modal clicando fora
window.onclick = function(event) {
    const modal = document.getElementById('confirmModal');
    if (event.target === modal) {
        closeModal();
    }
};