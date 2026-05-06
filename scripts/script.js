/* ===== Tema (claro por padrão + persistência) ===== */
    const themeToggle = document.getElementById('themeToggle');
    function applyTheme(mode){
      document.documentElement.classList.toggle('theme-dark', mode === 'dark');
      localStorage.setItem('sekae-theme', mode);
      themeToggle.textContent = mode === 'dark' ? '🌙' : '☀️';
    }
    (function initTheme(){
      const saved = localStorage.getItem('sekae-theme');
      applyTheme(saved || 'light'); // claro quando não houver preferência salva
    })();
    themeToggle?.addEventListener('click', ()=>{
      const isDark = document.documentElement.classList.contains('theme-dark');
      applyTheme(isDark ? 'light' : 'dark');
    });

    /* ===== Catálogo ===== */
    const produtos = [
      { id: 1, nome: 'Kit Full Body Sekae – Essential', preco: 1499.90, desc: 'Conjunto básico com sensores principais e cintas macias.' },
      { id: 2, nome: 'Kit Full Body Sekae – Pro',       preco: 2299.90, desc: 'Rastreamento avançado, melhor autonomia e case rígido.' },
      { id: 3, nome: 'Kit Full Body Sekae – Creator',   preco: 2999.90, desc: 'Voltado para captura e criação de conteúdo com precisão máxima.' },
      { id: 4, nome: 'Cinta Sekae – Conforto+',         preco: 199.90,  desc: 'Cinta respirável com ajuste rápido e firme.' },
      { id: 5, nome: 'Sensor Sekae – LX',               preco: 449.90,  desc: 'Sensor adicional de baixa latência e alta precisão.' },
      { id: 6, nome: 'Dock de Carga Sekae',             preco: 349.90,  desc: 'Carregamento organizado para até 6 sensores.' }
    ];

    /* ===== Estado do pedido ===== */
    let pedido = []; // {id,nome,preco,qty}

    /* ===== Elementos ===== */
    const lista = document.getElementById('listaProdutos');
    const ordenar = document.getElementById('ordenar');
    const orderCountEl = document.getElementById('orderCount');
    const orderStatusEl = document.getElementById('orderStatus');
    const orderTableBody = document.getElementById('orderTableBody');
    const orderTotalEl = document.getElementById('orderTotal');

    /* ===== Utils ===== */
    const formatBRL = v => v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
    const toCRLF = t => t.replace(/\r?\n/g,'\r\n');

    function updateOrderBadge(){
      const q = pedido.reduce((s,i)=>s+i.qty,0);
      orderCountEl.textContent = `Pedido (${q})`;
      orderStatusEl.textContent = q ? `${q} item(ns) no pedido` : 'Nenhum item no pedido.';
    }

    function addToOrder(id){
      const p = produtos.find(x=>x.id===id); if(!p) return;
      const i = pedido.findIndex(x=>x.id===id);
      if(i>=0) pedido[i].qty += 1; else pedido.push({id:p.id,nome:p.nome,preco:p.preco,qty:1});
      renderOrder(); updateOrderBadge();
    }

    function removeLine(id){
      pedido = pedido.filter(x=>x.id!==id);
      renderOrder(); updateOrderBadge();
    }

    function calcTotal(){ return pedido.reduce((s,i)=>s+i.preco*i.qty,0); }

    function renderOrder(){
      orderTableBody.innerHTML = pedido.map(item=>{
        const sub = item.preco*item.qty;
        return `
          <tr>
            <td class="px-4 py-3">${item.nome}</td>
            <td class="px-4 py-3">${formatBRL(item.preco)}</td>
            <td class="px-4 py-3">${item.qty}</td>
            <td class="px-4 py-3">${formatBRL(sub)}</td>
            <td class="px-4 py-3 text-center">
              <button class="underline underline-offset-4" style="color:var(--accent)" onclick="removeLine(${item.id})">Excluir</button>
            </td>
          </tr>
        `;
      }).join('');
      orderTotalEl.textContent = formatBRL(calcTotal());
    }

    function getOrderResumo(){
      if(!pedido.length) return 'Sem itens.';
      const linhas = pedido.map((i,idx)=>`${idx+1}. ${i.nome} — ${i.qty}x ${formatBRL(i.preco)} = ${formatBRL(i.preco*i.qty)}`);
      const total = calcTotal();
      linhas.push('',`Total: ${formatBRL(total)}`);
      return linhas.join('\n');
    }

    /* ===== Ações de envio ===== */
function buildEmailContent(){
  const assunto = 'Pedido Sekae - Full Body VR';
  const corpo = `Olá, gostaria de confirmar meu pedido.\r\n\r\nItens:\r\n${toCRLF(getOrderResumo())}\r\n\r\nNome: \r\nTelefone/WhatsApp: +XX (XX) XXXXX-XXXX \r\nEndereço: `;
  const emailDestino = 'pedidos@sekae.com'; // Defina o e-mail de destino aqui
  return { assunto, corpo, emailDestino };
}

document.getElementById('btnGmail')?.addEventListener('click', ()=>{
  const { assunto, corpo, emailDestino } = buildEmailContent();
  window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(emailDestino)}&su=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`,'_blank');
});

document.getElementById('btnOutlook')?.addEventListener('click', ()=>{
  const { assunto, corpo, emailDestino } = buildEmailContent();
  // Outlook pessoal; se usar Outlook corporativo mude a base para outlook.office.com/mail/deeplink/compose
  window.open(`https://outlook.live.com/owa/?path=/mail/action/compose&to=${encodeURIComponent(emailDestino)}&subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`,'_blank');
});


    document.getElementById('btnWhats')?.addEventListener('click', ()=>{
      const texto = `Olá! Segue meu pedido:%0A%0A${encodeURIComponent(getOrderResumo())}`;
      window.open(`https://wa.me/5527999496563?text=${texto}`,'_blank'); // TROCAR pelo seu número
    });

    document.getElementById('btnCopy')?.addEventListener('click', ()=>{
      navigator.clipboard?.writeText(getOrderResumo());
      alert('Resumo copiado!');
    });

    /* ===== Cards dos produtos (placeholder 800×600) ===== */
    function renderCards(arr){
      lista.innerHTML = arr.map(p=>`
        <article class="border border-soft rounded-2xl overflow-hidden bg-surface hover:shadow-xl transition">
          <div class="relative aspect-[4/3] overflow-hidden ph flex items-center justify-center">
            <div class="text-center text-muted text-xs leading-relaxed px-2">
              <strong>Imagem ${p.nome}</strong><br>
              Resol.: <span class="accent-text font-semibold">800×600 px</span><br>
              Formato: 4:3 • JPG/PNG/WebP
            </div>
          </div>
          <div class="p-4">
            <h3 class="font-bold">${p.nome}</h3>
            <p class="text-sm text-muted mt-1">${p.desc}</p>
            <div class="mt-4 flex items-center justify-between">
              <span class="text-lg font-black">${formatBRL(p.preco)}</span>
              <button class="btn btn-outline hover-orange" onclick="addToOrder(${p.id})">Adicionar</button>
            </div>
          </div>
        </article>
      `).join('');
    }

    function sortProdutos(tipo){
      let arr=[...produtos];
      if(tipo==='menor') arr.sort((a,b)=>a.preco-b.preco);
      if(tipo==='maior') arr.sort((a,b)=>b.preco-a.preco);
      renderCards(arr);
    }
    ordenar?.addEventListener('change',(e)=>sortProdutos(e.target.value));

    /* ===== Inicialização ===== */
    renderCards(produtos); renderOrder(); updateOrderBadge();

    /* ===== Parallax bolhas (desktop) ===== */
    (function(){
      const bubbles = Array.from(document.querySelectorAll('.bubble')).map(el=>{
        const depth = el.classList.contains('big')?0.035:el.classList.contains('med')?0.055:0.09;
        return {el,depth};
      });
      const mq = window.matchMedia('(min-width:768px)'); let enabled=false;
      function onMove(e){
        if(!enabled) return;
        const w=innerWidth,h=innerHeight,mx=(e.clientX??w/2)/w-0.5,my=(e.clientY??h/2)/h-0.5, AMP=110;
        bubbles.forEach(({el,depth})=>{
          el.style.setProperty('--px',(mx*AMP*depth).toFixed(2)+'px');
          el.style.setProperty('--py',(my*AMP*depth).toFixed(2)+'px');
          el.style.setProperty('--pz',(26*depth).toFixed(2)+'px');
        });
      }
      function activate(state){
        enabled=state;
        if(!enabled) bubbles.forEach(({el})=>{
          el.style.setProperty('--px','0px'); el.style.setProperty('--py','0px'); el.style.setProperty('--pz','0px');
        });
      }
      const handleMQ = e=>activate(e.matches);
      mq.addEventListener ? mq.addEventListener('change',handleMQ) : mq.addListener(handleMQ);
      activate(mq.matches);
      addEventListener('mousemove', onMove, {passive:true});
      onMove({clientX:innerWidth/2, clientY:innerHeight/2});
    })();