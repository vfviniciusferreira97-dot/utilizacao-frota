/* Comprovante de envio: só aparece quando o servidor confirma que recebeu.
   Mostra o protocolo, a data e a hora do servidor e o resumo do que foi enviado.
   As telas chamam: MigrarComprovante.enviando() antes de enviar, .recebido(registro, resposta) a cada
   confirmação e .mostrarSeHouver() no fim (devolve true se abriu o comprovante). */
(function () {
  var css = '' +
    '#cpTela{display:none;position:fixed;inset:0;z-index:50;background:rgba(17,17,17,.6);align-items:flex-start;justify-content:center;overflow:auto;padding:16px 12px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '#cpTela .cp-caixa{background:#fff;color:#111;border-radius:18px;width:100%;max-width:460px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,.35);margin:auto 0}' +
    '#cpTela .cp-topo{background:#0b9a0b;color:#fff;text-align:center;padding:22px 16px 18px}' +
    '#cpTela.cp-env .cp-topo{background:#111}' +
    '#cpTela .cp-sinal{font-size:54px;line-height:1;font-weight:800}' +
    '#cpTela .cp-tit{font-size:24px;font-weight:800;margin-top:8px}' +
    '#cpTela .cp-sub{font-size:16px;margin-top:4px;opacity:.95}' +
    '#cpTela .cp-corpo{padding:6px 16px 4px}' +
    '#cpTela .cp-item{border-bottom:1px solid #e3e7e4;padding:12px 0}' +
    '#cpTela .cp-item:last-child{border-bottom:0}' +
    '#cpTela .cp-qual{font-size:15px;font-weight:700;text-transform:uppercase;letter-spacing:.03em;color:#555}' +
    '#cpTela .cp-prot{font-size:30px;font-weight:800;letter-spacing:.08em;margin:2px 0}' +
    '#cpTela .cp-hora{font-size:16px;color:#0b6b0b;font-weight:700}' +
    '#cpTela table{width:100%;border-collapse:collapse;margin-top:8px;font-size:17px}' +
    '#cpTela td{padding:5px 0;vertical-align:top}' +
    '#cpTela td:first-child{color:#666;width:42%;padding-right:8px}' +
    '#cpTela td:last-child{font-weight:700;word-break:break-word}' +
    '#cpTela .cp-av{margin-top:8px;background:#fff3e0;border:2px solid #f0b46c;border-radius:10px;padding:8px 10px;font-size:15px}' +
    '#cpTela .cp-rep{margin-top:8px;font-size:15px;color:#555}' +
    '#cpTela .cp-dica{font-size:14px;color:#666;text-align:center;padding:6px 16px 0}' +
    '#cpTela button{display:block;width:calc(100% - 32px);margin:14px 16px 16px;padding:17px;font-size:21px;font-weight:800;border-radius:14px;border:0;background:#111;color:#fff}' +
    '#cpTela.cp-ok button{background:#0b9a0b}';
  var tela, itens = [], tmr = null;
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function base() {
    if (tela) return tela;
    var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
    tela = el('div'); tela.id = 'cpTela'; tela.setAttribute('role', 'dialog'); tela.setAttribute('aria-modal', 'true');
    document.body.appendChild(tela);
    return tela;
  }
  function fechar() { if (tmr) { clearTimeout(tmr); tmr = null; } if (tela) tela.style.display = 'none'; }
  function protocolo(id) { return String(id || '').replace(/[^A-Za-z0-9]/g, '').slice(-6).toUpperCase(); }
  function agora() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' às ' + p(d.getHours()) + ':' + p(d.getMinutes()); }

  /** Tela de espera enquanto o envio sobe (o servidor leva alguns segundos). */
  function enviando() {
    var t = base(); t.className = 'cp-env'; t.textContent = '';
    var c = el('div', 'cp-caixa'), topo = el('div', 'cp-topo');
    topo.appendChild(el('div', 'cp-sinal', '⏳')); topo.appendChild(el('div', 'cp-tit', 'Enviando…'));
    topo.appendChild(el('div', 'cp-sub', 'Aguarde a confirmação do sistema.'));
    c.appendChild(topo);
    var b = el('button', '', 'Continuar usando o app'); b.style.display = 'none'; b.type = 'button';
    var dica = el('div', 'cp-dica', 'O sinal está fraco. O envio já está guardado no celular e continua sozinho; o comprovante aparece quando o sistema receber.');
    dica.style.display = 'none';
    c.appendChild(dica); c.appendChild(b); b.onclick = fechar;
    t.appendChild(c); t.style.display = 'flex';
    if (tmr) clearTimeout(tmr);
    tmr = setTimeout(function () { b.style.display = 'block'; dica.style.display = 'block'; }, 15000);
  }
  /** Guarda uma confirmação do servidor para o comprovante. */
  function recebido(r, resp) {
    r = r || {}; resp = resp || {};
    var linhas = Array.isArray(r.cp) && r.cp.length ? r.cp : (r.resumo ? [['Envio', r.resumo]] : []);
    itens.push({ titulo: r.cpTit || 'Envio', id: r.id, recebido: resp.recebido || agora(), linhas: linhas, aviso: resp.alerta || '', repetido: !!resp.repetido });
  }
  function guardarHist(lista) {
    try { var h = JSON.parse(localStorage.getItem('cp_hist') || '[]');
      lista.forEach(function (x) { h.unshift({ t: x.titulo, p: protocolo(x.id), em: x.recebido, l: x.linhas }); });
      localStorage.setItem('cp_hist', JSON.stringify(h.slice(0, 40))); } catch (e) {}
  }
  /** Abre o comprovante com o que foi confirmado; sem nada confirmado, só fecha a tela de espera. */
  function mostrarSeHouver() {
    if (!itens.length) { if (tela && tela.className === 'cp-env') fechar(); return false; }   // não fecha um comprovante que a pessoa está lendo
    var lista = itens; itens = [];
    if (tmr) { clearTimeout(tmr); tmr = null; }
    var t = base(); t.className = 'cp-ok'; t.textContent = '';
    var c = el('div', 'cp-caixa'), topo = el('div', 'cp-topo');
    topo.appendChild(el('div', 'cp-sinal', '✓'));
    topo.appendChild(el('div', 'cp-tit', lista.length > 1 ? lista.length + ' envios recebidos pelo sistema' : 'Recebido pelo sistema'));
    topo.appendChild(el('div', 'cp-sub', 'Comprovante de envio'));
    c.appendChild(topo);
    var corpo = el('div', 'cp-corpo');
    lista.forEach(function (x) {
      var it = el('div', 'cp-item');
      it.appendChild(el('div', 'cp-qual', x.titulo));
      it.appendChild(el('div', 'cp-prot', 'Protocolo ' + protocolo(x.id)));
      it.appendChild(el('div', 'cp-hora', 'Recebido em ' + x.recebido));
      if (x.linhas.length) {
        var tb = el('table');
        x.linhas.forEach(function (l) { if (l[1] === '' || l[1] == null) return; var tr = el('tr'); tr.appendChild(el('td', '', l[0])); tr.appendChild(el('td', '', String(l[1]))); tb.appendChild(tr); });
        it.appendChild(tb);
      }
      if (x.aviso) it.appendChild(el('div', 'cp-av', '⚠️ ' + x.aviso));
      if (x.repetido) it.appendChild(el('div', 'cp-rep', 'Este envio já tinha chegado antes; não foi lançado de novo.'));
      corpo.appendChild(it);
    });
    c.appendChild(corpo);
    c.appendChild(el('div', 'cp-dica', 'Se precisar comprovar o envio, tire um print desta tela.'));
    var b = el('button', '', 'OK'); b.type = 'button'; b.onclick = fechar; c.appendChild(b);
    t.appendChild(c); t.style.display = 'flex'; t.scrollTop = 0;
    guardarHist(lista);
    return true;
  }
  window.MigrarComprovante = { enviando: enviando, recebido: recebido, mostrarSeHouver: mostrarSeHouver, fechar: fechar, protocolo: protocolo };
})();
