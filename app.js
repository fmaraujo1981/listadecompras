// Recupera dados salvos no celular ou inicia array vazio
let listaCompras = JSON.parse(localStorage.getItem("lista_pwa_v1")) || [];

const form = document.getElementById("form-item");
const inputNome = document.getElementById("input-nome");
const inputQtd = document.getElementById("input-qtd");
const listaUI = document.getElementById("lista-ui");
const contadorTotal = document.getElementById("contador-total");
const btnLimpar = document.getElementById("btn-limpar");
const statusRede = document.getElementById("status-rede");

// Salva no localStorage e atualiza a tela
function salvarERenderizar() {
  localStorage.setItem("lista_pwa_v1", JSON.stringify(listaCompras));
  renderizarLista();
}

// Desenha os itens na Árvore DOM
function renderizarLista() {
  listaUI.innerHTML = "";
  contadorTotal.textContent = `Total: ${listaCompras.length} item(ns)`;

  listaCompras.forEach(item => {
    const li = document.createElement("li");
    li.className = `item-card ${item.comprado ? "comprado" : ""}`;

    li.innerHTML = `
      <div class="item-info" onclick="alternarItem(${item.id})">
        <input type="checkbox" ${item.comprado ? "checked" : ""} aria-label="Marcar ${item.nome}">
        <span class="item-nome"><strong>${item.qtd}x</strong> ${item.nome}</span>
      </div>
      <button class="btn-del" onclick="removerItem(${item.id})" aria-label="Remover ${item.nome}">✕</button>
    `;
    listaUI.appendChild(li);
  });
}

// Evento de Adicionar Item
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const nome = inputNome.value.trim();
  const qtd = Number(inputQtd.value) || 1;
  if (!nome) return;

  listaCompras.push({
    id: Date.now(),
    nome,
    qtd,
    comprado: false
  });

  inputNome.value = "";
  inputQtd.value = 1;
  inputNome.focus();
  salvarERenderizar();
});

// Alternar status Comprado / Pendente
window.alternarItem = (id) => {
  const item = listaCompras.find(i => i.id === id);
  if (item) {
    item.comprado = !item.comprado;
    salvarERenderizar();
  }
};

// Remover um item específico
window.removerItem = (id) => {
  listaCompras = listaCompras.filter(i => i.id !== id);
  salvarERenderizar();
};

// Limpar apenas itens já comprados
btnLimpar.addEventListener("click", () => {
  listaCompras = listaCompras.filter(i => !i.comprado);
  salvarERenderizar();
});

// Monitoramento de Conexão (Online / Offline)
function atualizarStatusRede() {
  if (navigator.onLine) {
    statusRede.textContent = "Online";
    statusRede.className = "badge online";
  } else {
    statusRede.textContent = "Offline";
    statusRede.className = "badge offline";
  }
}
window.addEventListener("online", atualizarStatusRede);
window.addEventListener("offline", atualizarStatusRede);

// Registro do Service Worker (Obrigatório para PWA Offline)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .then(() => console.log("✅ Service Worker registrado com sucesso!"))
      .catch(err => console.error("❌ Erro no Service Worker:", err));
  });
}

// Inicialização
atualizarStatusRede();
renderizarLista();
