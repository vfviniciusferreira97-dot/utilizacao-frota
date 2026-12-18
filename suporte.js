/* Botão de suporte (grupo do WhatsApp) no rodapé de todas as telas do app.
   Para trocar o grupo, mude só o link abaixo (e suba a versão do sw.js). */
(function () {
  var LINK = 'https://chat.whatsapp.com/E7qqs322moVIkYaScVKQAz';
  function por() {
    var alvo = document.getElementById('versao');
    if (!alvo || document.getElementById('suporteApp')) return;
    var a = document.createElement('a');
    a.id = 'suporteApp'; a.href = LINK; a.target = '_blank'; a.rel = 'noopener';
    a.textContent = '💬 Suporte · grupo no WhatsApp';
    a.style.cssText = 'display:block;margin:18px auto 6px;max-width:520px;padding:14px 12px;border:2px solid #25D366;border-radius:14px;background:#fff;color:#111;font-weight:700;font-size:17px;text-align:center;text-decoration:none';
    alvo.parentNode.insertBefore(a, alvo);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', por); else por();
})();
