/* Avisos no celular (Firebase Cloud Messaging) — usado pela frota (operador) e pela equipe (encarregado/RH).
   O service worker (sw.js) é quem mostra a notificação; aqui só pedimos a permissão e obtemos o "token" do aparelho. */
(function () {
  var FB_VER = '10.12.2';
  var FB_CFG = {
    apiKey: 'AIzaSyAVStR8AJ4V_D9BYnPmnr5Pa6LytIZIZ-E',
    authDomain: 'migrar-solucoes-avisos-b2879.firebaseapp.com',
    projectId: 'migrar-solucoes-avisos-b2879',
    storageBucket: 'migrar-solucoes-avisos-b2879.firebasestorage.app',
    messagingSenderId: '399247585475',
    appId: '1:399247585475:web:4838e139d7d8eee74f3276'
  };
  var VAPID = 'BGLv3sQxijSixtj4fdZu1gEM0nfb_86nacN1RA4P4CzVUXcqj7Z9JqmBu5oJBd1zuMxcUeVIUk2vkQGiLneSlwk';

  var ua = navigator.userAgent || '';
  var ehIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var instalado = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

  function suportado() { return 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window; }
  /** 'instalar' (iPhone fora do app) | 'sem-suporte' | 'default' | 'granted' | 'denied' */
  function estado() {
    if (FB_CFG.apiKey.indexOf('__') === 0) return 'sem-suporte';         // ainda não configurado
    if (ehIOS && !instalado) return 'instalar';
    if (!suportado()) return 'sem-suporte';
    return Notification.permission;
  }

  var carregando = null;
  function carregarSdk() {
    if (window.firebase && window.firebase.messaging) return Promise.resolve();
    if (carregando) return carregando;
    var s = function (n) {
      return new Promise(function (ok, erro) {
        var e = document.createElement('script');
        e.src = 'https://www.gstatic.com/firebasejs/' + FB_VER + '/' + n;
        e.onload = ok; e.onerror = function () { carregando = null; erro(new Error('Sem conexão para ativar os avisos. Tente com sinal.')); };
        document.head.appendChild(e);
      });
    };
    carregando = s('firebase-app-compat.js').then(function () { return s('firebase-messaging-compat.js'); });
    return carregando;
  }

  /** pedir=true só dentro do toque no botão (exigência do iPhone). */
  async function obterToken(pedir) {
    if (pedir && Notification.permission === 'default') {
      var p = await Notification.requestPermission();
      if (p !== 'granted') throw new Error('negado');
    }
    if (Notification.permission !== 'granted') throw new Error('negado');
    await carregarSdk();
    if (!window.firebase.apps.length) window.firebase.initializeApp(FB_CFG);
    var reg = await navigator.serviceWorker.ready;
    var tok = await window.firebase.messaging().getToken({ vapidKey: VAPID, serviceWorkerRegistration: reg });
    if (!tok) throw new Error('O celular não liberou o aviso. Tente de novo.');
    return tok;
  }

  function aparelho() {
    return (ehIOS ? 'iPhone' : /android/i.test(ua) ? 'Android' : 'Computador') + (instalado ? ' (app instalado)' : ' (navegador)');
  }

  window.MigrarAvisos = { estado: estado, obterToken: obterToken, aparelho: aparelho, ehIOS: ehIOS };
})();
