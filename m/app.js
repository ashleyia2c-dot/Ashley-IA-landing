/* Ashley on the phone.
 *
 * The QR on the PC opens this page at its fixed address (Ashley's website)
 * with #r=<relay id>&k=<token>&s=<tunnel> in the fragment. The token is kept
 * on this phone and sent with every call to the PC; the page asks the PC for
 * the chat every couple of seconds (only the changes come back) and sends what
 * you write. When the PC's address changes (every time Ashley starts), the
 * website's relay tells the page the new one. Everything the companion knows
 * stays on the PC.
 */
(function () {
  'use strict';

  // ── Texts (the PC's language once connected) ─────────────────────────
  const I18N = {
    en: {
      online: 'online', typing: 'typing…', reconnecting: 'reconnecting…', unreachable: 'PC not reachable',
      placeholder: 'Message {name}…', empty: 'Say something to {name}.', new_messages: 'New messages',
      today: 'Today', yesterday: 'Yesterday', story: 'Story', picture: 'Picture (open it on the PC)',
      pair_title: 'Connect to your PC', pair_body: 'On your PC, open Ashley, press the 📱 Mobile button and point your phone’s camera at the code.',
      off_title: 'Phone access is off', off_body: 'Turn it on from the 📱 Mobile button in Ashley on your PC.',
      bad_title: 'This code no longer works', bad_body: 'It was changed on the PC. Scan the new code from the 📱 Mobile button.',
      down_title: 'Can’t reach your PC', down_body: 'Check that the PC is on, with Ashley open and the phone turned on in its 📱 Mobile button. It reconnects by itself as soon as it can.',
      down_banner: 'Can’t reach your PC. Is it on, with Ashley open? It reconnects by itself.',
      retry: 'Try again', err_reply: 'Couldn’t get a reply. Your message is back in the box.',
      err_busy: 'Wait for the reply to finish.', err_trial: 'The trial has ended. Open Ashley on your PC to unlock it.',
      err_access: 'Open Ashley on your PC to activate a license.', err_long: 'That message is too long.',
      err_network: 'No connection with your PC. Your message is back in the box.',
      memories: 'Memories', memories_empty: '{name} hasn’t saved anything about you yet.',
      forget: 'Disconnect this phone', forget_confirm: 'Disconnect this phone? You’ll need to scan the code again.',
      menu: 'Menu', send: 'Send',
    },
    es: {
      online: 'en línea', typing: 'escribiendo…', reconnecting: 'reconectando…', unreachable: 'PC no disponible',
      placeholder: 'Escribe a {name}…', empty: 'Dile algo a {name}.', new_messages: 'Mensajes nuevos',
      today: 'Hoy', yesterday: 'Ayer', story: 'Historia', picture: 'Imagen (ábrela en el PC)',
      pair_title: 'Conecta con tu PC', pair_body: 'En tu PC, abre Ashley, pulsa el botón 📱 Móvil y apunta la cámara del móvil al código.',
      off_title: 'El móvil está apagado', off_body: 'Actívalo desde el botón 📱 Móvil de Ashley en tu PC.',
      bad_title: 'Este código ya no vale', bad_body: 'Se cambió en el PC. Escanea el código nuevo desde el botón 📱 Móvil.',
      down_title: 'No llego a tu PC', down_body: 'Comprueba que el PC está encendido, con Ashley abierta y el móvil activado en su botón 📱 Móvil. Se vuelve a conectar sola en cuanto pueda.',
      down_banner: 'No llego a tu PC. ¿Está encendido, con Ashley abierta? Se vuelve a conectar sola.',
      retry: 'Reintentar', err_reply: 'No pude responder. Tu mensaje ha vuelto a la caja.',
      err_busy: 'Espera a que termine la respuesta.', err_trial: 'La prueba terminó. Abre Ashley en tu PC para desbloquearla.',
      err_access: 'Abre Ashley en tu PC para activar una licencia.', err_long: 'Ese mensaje es demasiado largo.',
      err_network: 'Sin conexión con tu PC. Tu mensaje ha vuelto a la caja.',
      memories: 'Recuerdos', memories_empty: '{name} todavía no ha guardado nada de ti.',
      forget: 'Desconectar este móvil', forget_confirm: '¿Desconectar este móvil? Tendrás que volver a escanear el código.',
      menu: 'Menú', send: 'Enviar',
    },
    fr: {
      online: 'en ligne', typing: 'écrit…', reconnecting: 'reconnexion…', unreachable: 'PC injoignable',
      placeholder: 'Écris à {name}…', empty: 'Dis quelque chose à {name}.', new_messages: 'Nouveaux messages',
      today: 'Aujourd’hui', yesterday: 'Hier', story: 'Histoire', picture: 'Image (ouvre-la sur le PC)',
      pair_title: 'Connecte-toi à ton PC', pair_body: 'Sur ton PC, ouvre Ashley, appuie sur le bouton 📱 Mobile et pointe l’appareil photo du téléphone vers le code.',
      off_title: 'Le téléphone est désactivé', off_body: 'Active-le depuis le bouton 📱 Mobile d’Ashley sur ton PC.',
      bad_title: 'Ce code ne marche plus', bad_body: 'Il a été changé sur le PC. Scanne le nouveau code depuis le bouton 📱 Mobile.',
      down_title: 'Impossible de joindre ton PC', down_body: 'Vérifie que le PC est allumé, avec Ashley ouverte et le téléphone activé dans son bouton 📱 Mobile. La connexion revient toute seule dès que possible.',
      down_banner: 'Impossible de joindre ton PC. Il est allumé, avec Ashley ouverte ? La connexion revient toute seule.',
      retry: 'Réessayer', err_reply: 'Pas de réponse. Ton message est revenu dans la zone de texte.',
      err_busy: 'Attends la fin de la réponse.', err_trial: 'L’essai est terminé. Ouvre Ashley sur ton PC pour la débloquer.',
      err_access: 'Ouvre Ashley sur ton PC pour activer une licence.', err_long: 'Ce message est trop long.',
      err_network: 'Pas de connexion avec ton PC. Ton message est revenu dans la zone de texte.',
      memories: 'Souvenirs', memories_empty: '{name} n’a encore rien gardé sur toi.',
      forget: 'Déconnecter ce téléphone', forget_confirm: 'Déconnecter ce téléphone ? Il faudra rescanner le code.',
      menu: 'Menu', send: 'Envoyer',
    },
    ja: {
      online: 'オンライン', typing: '入力中…', reconnecting: '再接続中…', unreachable: 'PCに接続できません',
      placeholder: '{name}にメッセージ…', empty: '{name}に話しかけてみよう。', new_messages: '新しいメッセージ',
      today: '今日', yesterday: '昨日', story: 'ストーリー', picture: '画像（PCで開いてください）',
      pair_title: 'PCに接続', pair_body: 'PCでAshleyを開き、📱 モバイルボタンを押して、スマホのカメラをコードに向けてください。',
      off_title: 'スマホ接続はオフです', off_body: 'PCのAshleyの📱 モバイルボタンからオンにしてください。',
      bad_title: 'このコードはもう使えません', bad_body: 'PCで変更されました。📱 モバイルボタンから新しいコードを読み取ってください。',
      down_title: 'PCに接続できません', down_body: 'PCの電源が入っていて、Ashleyが開いていて、📱 モバイルボタンでスマホがオンになっているか確認してください。接続できるようになれば自動でつながります。',
      down_banner: 'PCに接続できません。電源が入っていて、Ashleyは開いていますか？自動でつながり直します。',
      retry: 'もう一度試す', err_reply: '返事を取得できませんでした。メッセージは入力欄に戻しました。',
      err_busy: '返事が終わるまで待ってください。', err_trial: 'トライアルが終了しました。PCでAshleyを開いて解除してください。',
      err_access: 'PCでAshleyを開いてライセンスを有効にしてください。', err_long: 'メッセージが長すぎます。',
      err_network: 'PCと接続できません。メッセージは入力欄に戻しました。',
      memories: '記憶', memories_empty: '{name}はまだあなたについて何も覚えていません。',
      forget: 'このスマホの接続を切る', forget_confirm: 'このスマホの接続を切りますか？もう一度コードを読み取る必要があります。',
      menu: 'メニュー', send: '送信',
    },
    de: {
      online: 'online', typing: 'schreibt…', reconnecting: 'verbinde neu…', unreachable: 'PC nicht erreichbar',
      placeholder: 'Nachricht an {name}…', empty: 'Sag {name} etwas.', new_messages: 'Neue Nachrichten',
      today: 'Heute', yesterday: 'Gestern', story: 'Geschichte', picture: 'Bild (am PC öffnen)',
      pair_title: 'Mit deinem PC verbinden', pair_body: 'Öffne Ashley am PC, drück den Button 📱 Mobil und richte die Handykamera auf den Code.',
      off_title: 'Handyzugang ist aus', off_body: 'Schalte ihn über den Button 📱 Mobil in Ashley am PC ein.',
      bad_title: 'Dieser Code gilt nicht mehr', bad_body: 'Er wurde am PC geändert. Scanne den neuen Code über den Button 📱 Mobil.',
      down_title: 'PC nicht erreichbar', down_body: 'Prüfe, ob der PC an ist, Ashley offen ist und das Handy über den Button 📱 Mobil eingeschaltet ist. Sobald es geht, verbindet es sich von selbst neu.',
      down_banner: 'PC nicht erreichbar. Ist er an und Ashley offen? Es verbindet sich von selbst neu.',
      retry: 'Erneut versuchen', err_reply: 'Keine Antwort bekommen. Deine Nachricht ist wieder im Feld.',
      err_busy: 'Warte, bis die Antwort fertig ist.', err_trial: 'Die Testphase ist vorbei. Öffne Ashley am PC, um sie freizuschalten.',
      err_access: 'Öffne Ashley am PC, um eine Lizenz zu aktivieren.', err_long: 'Diese Nachricht ist zu lang.',
      err_network: 'Keine Verbindung zum PC. Deine Nachricht ist wieder im Feld.',
      memories: 'Erinnerungen', memories_empty: '{name} hat sich noch nichts über dich gemerkt.',
      forget: 'Dieses Handy trennen', forget_confirm: 'Dieses Handy trennen? Du musst den Code dann neu scannen.',
      menu: 'Menü', send: 'Senden',
    },
    ru: {
      online: 'в сети', typing: 'печатает…', reconnecting: 'переподключение…', unreachable: 'ПК недоступен',
      placeholder: 'Сообщение для {name}…', empty: 'Скажи что-нибудь {name}.', new_messages: 'Новые сообщения',
      today: 'Сегодня', yesterday: 'Вчера', story: 'История', picture: 'Изображение (открой на ПК)',
      pair_title: 'Подключись к ПК', pair_body: 'На ПК открой Ashley, нажми кнопку 📱 Мобиль и наведи камеру телефона на код.',
      off_title: 'Доступ с телефона выключен', off_body: 'Включи его кнопкой 📱 Мобиль в Ashley на ПК.',
      bad_title: 'Этот код больше не работает', bad_body: 'Его сменили на ПК. Отсканируй новый код с кнопки 📱 Мобиль.',
      down_title: 'Не могу достучаться до ПК', down_body: 'Проверь, что ПК включён, Ashley открыта и телефон включён кнопкой 📱 Мобиль. Соединение восстановится само, как только сможет.',
      down_banner: 'Не могу достучаться до ПК. Он включён, Ashley открыта? Соединение восстановится само.',
      retry: 'Повторить', err_reply: 'Не удалось получить ответ. Твоё сообщение вернулось в поле.',
      err_busy: 'Подожди, пока ответ закончится.', err_trial: 'Пробный период закончился. Открой Ashley на ПК, чтобы разблокировать.',
      err_access: 'Открой Ashley на ПК, чтобы активировать лицензию.', err_long: 'Сообщение слишком длинное.',
      err_network: 'Нет связи с ПК. Твоё сообщение вернулось в поле.',
      memories: 'Воспоминания', memories_empty: '{name} пока ничего о тебе не запомнила.',
      forget: 'Отключить этот телефон', forget_confirm: 'Отключить этот телефон? Код придётся сканировать заново.',
      menu: 'Меню', send: 'Отправить',
    },
    ko: {
      online: '온라인', typing: '입력 중…', reconnecting: '다시 연결 중…', unreachable: 'PC에 연결할 수 없음',
      placeholder: '{name}에게 메시지…', empty: '{name}에게 말을 걸어 봐.', new_messages: '새 메시지',
      today: '오늘', yesterday: '어제', story: '스토리', picture: '이미지 (PC에서 열어 줘)',
      pair_title: 'PC에 연결하기', pair_body: 'PC에서 Ashley를 열고 📱 모바일 버튼을 누른 다음, 휴대폰 카메라를 코드에 비춰.',
      off_title: '휴대폰 연결이 꺼져 있어', off_body: 'PC의 Ashley에서 📱 모바일 버튼으로 켜 줘.',
      bad_title: '이 코드는 더 이상 안 돼', bad_body: 'PC에서 바뀌었어. 📱 모바일 버튼에서 새 코드를 스캔해 줘.',
      down_title: 'PC에 연결할 수 없어', down_body: 'PC가 켜져 있고 Ashley가 열려 있으며 📱 모바일 버튼에서 휴대폰이 켜져 있는지 확인해 줘. 되는 대로 알아서 다시 연결돼.',
      down_banner: 'PC에 연결할 수 없어. 켜져 있고 Ashley가 열려 있어? 알아서 다시 연결돼.',
      retry: '다시 시도', err_reply: '답을 받지 못했어. 메시지는 입력창으로 돌려놨어.',
      err_busy: '답이 끝날 때까지 기다려 줘.', err_trial: '체험이 끝났어. PC에서 Ashley를 열어 잠금을 풀어 줘.',
      err_access: 'PC에서 Ashley를 열어 라이선스를 활성화해 줘.', err_long: '메시지가 너무 길어.',
      err_network: 'PC와 연결이 안 돼. 메시지는 입력창으로 돌려놨어.',
      memories: '기억', memories_empty: '{name}은(는) 아직 너에 대해 저장한 게 없어.',
      forget: '이 휴대폰 연결 끊기', forget_confirm: '이 휴대폰 연결을 끊을까? 코드를 다시 스캔해야 해.',
      menu: '메뉴', send: '보내기',
    },
  };

  const K = {
    token: 'ashley.m.token',
    server: 'ashley.m.server',
    relay: 'ashley.m.relay',
    lang: 'ashley.m.lang',
    chat: 'ashley.m.chat',
    draft: 'ashley.m.draft',
  };
  const store = {
    get(k) { try { return localStorage.getItem(k) || ''; } catch { return ''; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* full or blocked */ } },
    del(k) { try { localStorage.removeItem(k); } catch { /* blocked */ } },
  };

  let lang = store.get(K.lang) || (navigator.language || 'en').slice(0, 2).toLowerCase();
  if (!I18N[lang]) lang = 'en';
  const t = (key, vars) => {
    let s = (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.split('{' + k + '}').join(v);
    return s;
  };

  // ── State ───────────────────────────────────────────────────────────
  // The page normally lives on Ashley's website; the PC also serves a copy
  // through its tunnel. The relay is always on the website.
  const onTunnel = /\.trycloudflare\.com$/i.test(location.hostname);
  const RELAY_BASE = onTunnel ? 'https://ashley-ia.pages.dev' : location.origin;
  const TUNNEL_RE = /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/i;
  let token = '';
  let server = '';
  let relay = '';
  let relayAskedAt = 0;
  let rev = '';
  let messages = [];         // the chat as the PC has it
  let pending = null;        // {text, at}: sent, not yet in the PC's chat
  let sending = false;
  let replying = false;      // the PC is writing a phone reply
  let companion = { key: 'ashley', name: 'Ashley' };
  let avatarFor = '';
  let avatarUrl = '';
  let failures = 0;
  let pollTimer = null;
  let polling = false;
  let pinned = true;         // the chat sits at the newest message
  let seen = new Set();      // ids already drawn (new ones get the entry animation)
  let connected = false;

  const $ = (id) => document.getElementById(id);
  const app = $('app');
  const chat = $('chat');
  const inner = $('chat-inner');
  const input = $('input');
  const sendBtn = $('send');
  const statusEl = $('status');
  const newPill = $('new-pill');

  // ── The keyboard never covers the box you type in ───────────────────
  // The page is sized to the visible part of the screen (visualViewport),
  // and if you were at the newest message you stay there while it resizes.
  function fitViewport() {
    const vv = window.visualViewport;
    if (!vv) return;
    app.style.setProperty('--app-h', vv.height + 'px');
    app.style.setProperty('--app-top', vv.offsetTop + 'px');
    if (pinned) toBottom(false);
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', fitViewport);
    window.visualViewport.addEventListener('scroll', fitViewport);
  }
  window.addEventListener('resize', fitViewport);

  // ── Scrolling ───────────────────────────────────────────────────────
  function nearBottom() {
    return chat.scrollHeight - chat.scrollTop - chat.clientHeight < 90;
  }
  function toBottom(smooth) {
    const go = () => {
      chat.scrollTo({ top: chat.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
    };
    go();
    requestAnimationFrame(go);
    pinned = true;
    newPill.hidden = true;
  }
  chat.addEventListener('scroll', () => {
    pinned = nearBottom();
    if (pinned) newPill.hidden = true;
  }, { passive: true });
  // Pictures and fonts arriving late grow the chat: keep the newest message
  // in view if that's where you were.
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => { if (pinned) toBottom(false); }).observe(inner);
  }
  newPill.addEventListener('click', () => toBottom(true));

  // ── Text formatting (escaped first; *acts*, **bold**, links) ────────
  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function inline(s) {
    let h = esc(s);
    h = h.replace(/\[([^\]\n]{1,200})\]\((https?:\/\/[^\s)]+)\)/g,
      (m, label, url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`);
    h = h.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g,
      (m, pre, url) => `${pre}<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`);
    h = h.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
    h = h.replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, '$1<em class="act">$2</em>');
    h = h.replace(/(^|\s)_([^_\n]+)_(?=\s|$|[.,!?])/g, '$1<em class="act">$2</em>');
    return h;
  }
  function format(text) {
    const paras = String(text || '').replace(/\r/g, '').trim().split(/\n{2,}/);
    return paras.map((p) => {
      const lines = p.split('\n').map((line) => {
        const head = line.match(/^#{1,6}\s+(.*)$/);
        if (head) return `<strong>${inline(head[1])}</strong>`;
        const item = line.match(/^\s*[-*•]\s+(.*)$/);
        if (item) return '• ' + inline(item[1]);
        return inline(line);
      });
      return `<p>${lines.join('<br>')}</p>`;
    }).join('');
  }

  // ── Times ───────────────────────────────────────────────────────────
  function parseTs(ts) {
    const d = ts ? new Date(ts) : null;
    return d && !isNaN(d) ? d : null;
  }
  function timeOf(d) {
    try { return d.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' }); } catch { return ''; }
  }
  function dayLabel(d) {
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diff = Math.round((today - day) / 86400000);
    if (diff === 0) return t('today');
    if (diff === 1) return t('yesterday');
    try { return d.toLocaleDateString(lang, { weekday: 'short', day: 'numeric', month: 'short' }); } catch { return d.toDateString(); }
  }

  // ── Drawing the chat ────────────────────────────────────────────────
  function visibleList() {
    const list = messages.slice();
    if (pending) {
      list.push({ id: 'pending', role: 'user', content: pending.text, ts: pending.at, pending: true });
    }
    return list;
  }

  function render(opts) {
    const force = opts && opts.forceBottom;
    const stay = force || pinned || nearBottom();
    const prevCount = inner.querySelectorAll('[data-id]').length;
    const frag = document.createDocumentFragment();
    const list = visibleList();
    let lastDay = '';
    let gotNew = false;
    list.forEach((m, i) => {
      const d = parseTs(m.ts);
      const dk = d ? d.toDateString() : '';
      if (dk && dk !== lastDay) {
        lastDay = dk;
        const sep = document.createElement('div');
        sep.className = 'day';
        sep.textContent = dayLabel(d);
        frag.appendChild(sep);
      }
      const next = list[i + 1];
      const prev = list[i - 1];
      const isNew = !seen.has(m.id);
      if (isNew && !m.pending) gotNew = gotNew || m.role !== 'user';
      frag.appendChild(m.role === 'system'
        ? sysNode(m, isNew)
        : msgNode(m, isNew, !next || next.role !== m.role, !prev || prev.role !== m.role));
    });
    if (!list.length) {
      const e = document.createElement('div');
      e.className = 'empty';
      e.textContent = t('empty', { name: companion.name });
      frag.appendChild(e);
    }
    if (replying || (sending && pending)) frag.appendChild(typingNode());
    inner.replaceChildren(frag);
    list.forEach((m) => { if (!m.pending) seen.add(m.id); });
    if (stay) toBottom(prevCount > 0 && !force);
    else if (gotNew) {
      $('new-pill-text').textContent = t('new_messages');
      newPill.hidden = false;
    }
  }

  function msgNode(m, isNew, isLast, isFirst) {
    const row = document.createElement('div');
    row.className = 'row ' + (m.role === 'user' ? 'user' : 'assistant');
    if (isLast) row.classList.add('last');
    if (isFirst) row.classList.add('gap');
    if (m.pending) row.classList.add('pending');
    if (isNew && seen.size) row.classList.add('enter');
    row.dataset.id = m.id;
    if (m.role !== 'user') {
      const mini = document.createElement('div');
      mini.className = 'mini';
      if (avatarUrl) mini.style.backgroundImage = `url("${avatarUrl}")`;
      row.appendChild(mini);
    }
    const b = document.createElement('div');
    b.className = 'bubble';
    if (m.image) {
      const img = document.createElement('img');
      img.className = 'pic';
      img.alt = '';
      img.src = m.image;
      b.appendChild(img);
    } else if (m.image_omitted) {
      const off = document.createElement('div');
      off.className = 'pic-off';
      off.textContent = '📷 ' + t('picture');
      b.appendChild(off);
    }
    const body = document.createElement('div');
    body.innerHTML = format(m.content);
    b.appendChild(body);
    const d = parseTs(m.ts);
    if (isLast && d) {
      const tm = document.createElement('span');
      tm.className = 'time';
      tm.textContent = timeOf(d);
      b.appendChild(tm);
    }
    row.appendChild(b);
    return row;
  }

  function sysNode(m, isNew) {
    const el = document.createElement('div');
    el.className = 'sys' + (m.verdict ? ' card ' + m.verdict : '') + (isNew && seen.size ? ' enter' : '');
    el.dataset.id = m.id;
    el.innerHTML = format(m.content);
    return el;
  }

  function typingNode() {
    const row = document.createElement('div');
    row.className = 'row assistant last gap typing';
    const mini = document.createElement('div');
    mini.className = 'mini';
    if (avatarUrl) mini.style.backgroundImage = `url("${avatarUrl}")`;
    row.appendChild(mini);
    const b = document.createElement('div');
    b.className = 'bubble';
    b.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>';
    row.appendChild(b);
    return row;
  }

  // ── Header ──────────────────────────────────────────────────────────
  function setStatus(kind) {
    const map = { online: 'online', typing: 'typing', reconnecting: 'reconnecting', unreachable: 'unreachable' };
    statusEl.textContent = kind ? t(map[kind] || kind) : '';
    statusEl.className = 'status' + (kind === 'typing' ? ' typing' : (kind === 'reconnecting' || kind === 'unreachable') ? ' warn' : '');
  }
  function refreshStatus() {
    if (!connected) return;
    if (failures >= 2) setStatus(failures >= 4 ? 'unreachable' : 'reconnecting');
    else setStatus(replying || sending ? 'typing' : 'online');
  }
  function applyCompanion(c) {
    if (!c) return;
    const changed = c.key !== companion.key;
    companion = { key: c.key || 'ashley', name: c.name || 'Ashley', story: c.story || '' };
    $('name').textContent = companion.name;
    $('avatar-initial').textContent = (companion.name || 'A').trim().charAt(0).toUpperCase();
    document.title = companion.name;
    input.placeholder = t('placeholder', { name: companion.name });
    const story = $('story');
    story.hidden = !companion.story;
    story.textContent = companion.story ? '📖 ' + companion.story : '';
    if (changed || avatarFor !== companion.key) loadAvatar();
  }
  let avatarLoading = '';
  async function loadAvatar() {
    // Only once the token is known (the cached chat is drawn before that),
    // and marked as done only when the picture really arrived.
    const forKey = companion.key;
    if (!token || avatarLoading === forKey) return;
    avatarLoading = forKey;
    try {
      const res = await api('/api/mobile/avatar', { timeout: 15000 });
      if (!res.ok || forKey !== companion.key) return;
      avatarFor = forKey;
      const blob = await res.blob();
      if (avatarUrl) URL.revokeObjectURL(avatarUrl);
      avatarUrl = URL.createObjectURL(blob);
      const av = $('avatar');
      av.style.backgroundImage = `url("${avatarUrl}")`;
      av.classList.add('has-img');
      inner.querySelectorAll('.mini').forEach((el) => { el.style.backgroundImage = `url("${avatarUrl}")`; });
    } catch { /* keep the initial */ } finally {
      avatarLoading = '';
    }
  }
  function applyTheme(th) {
    if (!th) return;
    const root = document.documentElement.style;
    const ok = (v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
    if (ok(th.accent)) root.setProperty('--accent', th.accent);
    if (ok(th.surface)) {
      root.setProperty('--surface', th.surface);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', th.surface);
    }
    if (ok(th.ai_bubble)) root.setProperty('--ai', th.ai_bubble);
    if (ok(th.user_bubble)) root.setProperty('--user', th.user_bubble);
    if (ok(th.text)) root.setProperty('--text', th.text);
  }
  function applyLang(l) {
    if (!l || !I18N[l] || l === lang) return;
    lang = l;
    store.set(K.lang, l);
    document.documentElement.lang = l;
    sendBtn.setAttribute('aria-label', t('send'));
    $('menu-btn').setAttribute('aria-label', t('menu'));
    input.placeholder = t('placeholder', { name: companion.name });
    render();
  }

  // ── Full screens and messages ───────────────────────────────────────
  function showScreen(icon, title, body, btnLabel, onBtn) {
    connected = false;
    $('screen-icon').textContent = icon;
    $('screen-title').textContent = title;
    $('screen-body').textContent = body;
    const btn = $('screen-btn');
    btn.hidden = !btnLabel;
    btn.textContent = btnLabel || '';
    btn.onclick = onBtn || null;
    $('screen').hidden = false;
    chat.hidden = true;
    $('composer').hidden = true;
    $('menu-btn').hidden = true;
    $('banner').hidden = true;
    newPill.hidden = true;
    statusEl.textContent = '';
  }
  function showChat() {
    $('screen').hidden = true;
    chat.hidden = false;
    $('composer').hidden = false;
    $('menu-btn').hidden = false;
  }
  let toastTimer = null;
  function toast(text) {
    const el = $('toast');
    el.textContent = text;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 4200);
  }
  function banner(text) {
    const el = $('banner');
    el.hidden = !text;
    el.textContent = text || '';
  }

  // ── Talking to the PC ───────────────────────────────────────────────
  async function api(path, opts) {
    const o = opts || {};
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), o.timeout || 20000);
    try {
      return await fetch(server + path, {
        method: o.method || 'GET',
        headers: Object.assign({ 'X-Ashley-Token': token }, o.body ? { 'Content-Type': 'application/json' } : {}),
        body: o.body ? JSON.stringify(o.body) : undefined,
        cache: 'no-store',
        signal: ctrl.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  function saveCache() {
    try {
      store.set(K.chat, JSON.stringify({ companion, messages: messages.slice(-50) }));
    } catch { /* storage full */ }
  }
  function loadCache() {
    try {
      const c = JSON.parse(store.get(K.chat) || 'null');
      if (c && Array.isArray(c.messages)) {
        messages = c.messages;
        if (c.companion) applyCompanion(c.companion);
        return true;
      }
    } catch { /* broken cache */ }
    return false;
  }

  // The PC's address changed (Ashley restarted): the relay knows the new one.
  // Adopted only if the PC there accepts this phone's token.
  async function askRelay() {
    if (!relay || !token || Date.now() - relayAskedAt < 8000) return false;
    relayAskedAt = Date.now();
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 10000);
      let res;
      try {
        res = await fetch(RELAY_BASE + '/api/relay/' + encodeURIComponent(relay), { cache: 'no-store', signal: ctrl.signal });
      } finally {
        clearTimeout(timer);
      }
      if (!res.ok) return false;
      const data = await res.json();
      const url = String(data.url || '');
      if (!TUNNEL_RE.test(url) || url === server) return false;
      const before = server;
      server = url;
      let ok = false;
      try {
        const st = await api('/api/mobile/status', { timeout: 12000 });
        if (st.ok) ok = !!(await st.json()).paired;
      } catch { ok = false; }
      if (!ok) { server = before; return false; }
      store.set(K.server, url);
      rev = '';
      return true;
    } catch {
      return false;
    }
  }

  function settlePending() {
    // The PC wrote our message into its chat: the copy shown while sending
    // is no longer needed.
    if (!pending) return;
    const tail = messages.slice(-8);
    if (tail.some((m) => m.role === 'user' && m.content === pending.text && String(m.id).startsWith('mobile-u-'))) {
      pending = null;
    }
  }

  async function poll() {
    if (polling || !token) return;
    polling = true;
    try {
      const res = await api('/api/mobile/chat?rev=' + encodeURIComponent(rev), { timeout: 15000 });
      if (res.status === 401) return badToken();
      if (res.status === 404) return accessOff();
      if (!res.ok) throw new Error('http ' + res.status);
      const data = await res.json();
      if (failures) { failures = 0; banner(''); }
      applyLang(data.lang);
      applyTheme(data.theme);
      applyCompanion(data.companion);
      const wasReplying = replying;
      replying = !!data.replying;
      if (Array.isArray(data.messages)) {
        messages = data.messages;
        rev = data.rev || '';
        settlePending();
        render();
        saveCache();
      } else if (wasReplying !== replying) {
        render();
      }
      refreshStatus();
    } catch (e) {
      failures += 1;
      if (failures >= 2 && await askRelay()) {
        failures = 0;
        banner('');
      } else if (failures >= 4) {
        banner(t('down_banner'));
      }
      refreshStatus();
    } finally {
      polling = false;
      schedule();
    }
  }

  function schedule() {
    clearTimeout(pollTimer);
    if (!connected || document.hidden) return;
    let ms = sending || replying ? 1200 : 2500;
    if (failures) ms = Math.min(20000, 2500 * Math.pow(2, Math.min(failures - 1, 3)));
    pollTimer = setTimeout(poll, ms);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && connected) poll();
    else clearTimeout(pollTimer);
  });
  window.addEventListener('online', () => { if (connected) poll(); });

  function badToken() {
    store.del(K.token);
    token = '';
    showScreen('🔑', t('bad_title'), t('bad_body'));
  }
  function accessOff() {
    showScreen('📵', t('off_title'), t('off_body'), t('retry'), start);
  }

  // ── Sending ─────────────────────────────────────────────────────────
  function autosize() {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 150) + 'px';
    // A scroll bar only once the text is taller than the box can grow.
    input.style.overflowY = input.scrollHeight > 150 ? 'auto' : 'hidden';
    sendBtn.disabled = !input.value.trim() || sending;
  }
  input.addEventListener('input', () => {
    autosize();
    store.set(K.draft, input.value);
  });
  // A finger on the button must not take the focus off the box (the
  // keyboard would close and reopen on every message).
  sendBtn.addEventListener('pointerdown', (e) => e.preventDefault());
  sendBtn.addEventListener('mousedown', (e) => e.preventDefault());
  sendBtn.addEventListener('click', send);
  const finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  input.addEventListener('keydown', (e) => {
    // Japanese/Korean/Chinese keyboards confirm a word with Enter: never send then.
    if (e.isComposing || e.keyCode === 229) return;
    // With a real keyboard Enter sends (Shift+Enter: new line); on a phone
    // Enter is a new line and the button sends.
    if (finePointer && e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  });

  async function send() {
    const text = input.value.trim();
    if (!text || sending) return;
    if (text.length > 4096) { toast(t('err_long')); return; }
    sending = true;
    pending = { text, at: new Date().toISOString() };
    input.value = '';
    store.del(K.draft);
    autosize();
    render({ forceBottom: true });
    refreshStatus();
    schedule();
    let error = '';
    try {
      const res = await api('/api/mobile/send', { method: 'POST', body: { message: text }, timeout: 200000 });
      let data = {};
      try { data = await res.json(); } catch { /* not json */ }
      if (res.status === 401) { sending = false; pending = null; return badToken(); }
      if (res.status === 404) { sending = false; pending = null; return accessOff(); }
      if (!res.ok || !data.ok) {
        const code = data.error || '';
        error = code === 'busy' ? 'err_busy'
          : code === 'trial_over' ? 'err_trial'
          : code === 'access_required' ? 'err_access'
          : code === 'message_too_long' ? 'err_long'
          : 'err_reply';
      }
    } catch (e) {
      error = 'err_network';
    }
    sending = false;
    if (error) {
      pending = null;
      // The words go back where they were, unless something new was typed.
      if (!input.value.trim()) {
        input.value = text;
        store.set(K.draft, text);
        autosize();
      }
      toast(t(error));
      render();
      refreshStatus();
      schedule();
      return;
    }
    await poll();
  }

  // ── Menu and memories ───────────────────────────────────────────────
  function openSheet(title, body) {
    $('sheet-title').textContent = title;
    const el = $('sheet-body');
    el.replaceChildren(body);
    $('sheet-wrap').hidden = false;
  }
  function closeSheet() { $('sheet-wrap').hidden = true; }
  $('sheet-close').addEventListener('click', closeSheet);
  $('sheet-backdrop').addEventListener('click', closeSheet);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

  function menuItem(icon, label, onClick, danger) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'menu-item' + (danger ? ' danger' : '');
    b.innerHTML = icon;
    const span = document.createElement('span');
    span.textContent = label;
    b.appendChild(span);
    b.addEventListener('click', onClick);
    return b;
  }
  const ICON_BRAIN = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/></svg>';
  const ICON_OFF = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18.36 6.64A9 9 0 1 1 5.64 6.64"/><path d="M12 2v10"/></svg>';

  $('menu-btn').addEventListener('click', () => {
    const box = document.createElement('div');
    box.appendChild(menuItem(ICON_BRAIN, t('memories'), showMemories));
    box.appendChild(menuItem(ICON_OFF, t('forget'), () => {
      if (!window.confirm(t('forget_confirm'))) return;
      closeSheet();
      store.del(K.token);
      store.del(K.chat);
      store.del(K.relay);
      store.del(K.server);
      token = '';
      relay = '';
      connected = false;
      clearTimeout(pollTimer);
      showScreen('📱', t('pair_title'), t('pair_body'));
    }, true));
    openSheet(companion.name, box);
  });

  async function showMemories() {
    const box = document.createElement('div');
    box.innerHTML = '<div class="muted"><span class="dots"><i></i><i></i><i></i></span></div>';
    openSheet(t('memories'), box);
    try {
      const res = await api('/api/mobile/facts');
      const data = res.ok ? await res.json() : { facts: [] };
      const facts = (data.facts || []).slice().sort((a, b) =>
        (parseInt(b.importancia || b.importance, 10) || 0) - (parseInt(a.importancia || a.importance, 10) || 0));
      box.replaceChildren();
      if (!facts.length) {
        const e = document.createElement('div');
        e.className = 'muted';
        e.textContent = t('memories_empty', { name: companion.name });
        box.appendChild(e);
        return;
      }
      for (const f of facts) {
        const item = document.createElement('div');
        item.className = 'fact';
        const cat = f.categoria || f.category || '';
        if (cat) {
          const c = document.createElement('div');
          c.className = 'cat';
          c.textContent = cat;
          item.appendChild(c);
        }
        const txt = document.createElement('div');
        txt.textContent = f.hecho || f.fact || f.text || '';
        item.appendChild(txt);
        box.appendChild(item);
      }
    } catch {
      box.innerHTML = '';
      const e = document.createElement('div');
      e.className = 'muted';
      e.textContent = t('err_network').split('.')[0] + '.';
      box.appendChild(e);
    }
  }

  // ── Start ───────────────────────────────────────────────────────────
  function readLink() {
    // <tunnel>/m/#k=<token> (and, from another origin, &s=<server>). The
    // fragment is removed from the address bar and history right away.
    const hash = location.hash.replace(/^#/, '');
    if (!hash) return;
    const params = new URLSearchParams(hash);
    const k = params.get('k');
    const s = params.get('s');
    const r = params.get('r');
    if (k && /^[A-Za-z0-9_-]{16,128}$/.test(k)) {
      if (k !== store.get(K.token)) store.del(K.chat);
      store.set(K.token, k);
    }
    if (r && /^[A-Za-z0-9_-]{22,64}$/.test(r)) store.set(K.relay, r);
    if (s && TUNNEL_RE.test(s)) store.set(K.server, s);
    else if (onTunnel) store.set(K.server, location.origin);
    try { history.replaceState(null, '', location.pathname + location.search); } catch { /* ignore */ }
  }

  async function start() {
    token = store.get(K.token);
    relay = store.get(K.relay);
    server = (store.get(K.server) || (onTunnel ? location.origin : '')).replace(/\/+$/, '');
    if (!token) {
      showScreen('📱', t('pair_title'), t('pair_body'));
      return;
    }
    const status = async () => {
      if (!server) return null;
      try { return await api('/api/mobile/status', { timeout: 12000 }); } catch { return null; }
    };
    let res = await status();
    if ((!res || (!res.ok && res.status !== 404)) && relay) {
      relayAskedAt = 0;
      if (await askRelay()) res = await status();
    }
    if (!res || (!res.ok && res.status !== 404)) {
      // The PC is off, Ashley is closed, or the address changed. Keep the
      // chat from last time on screen if there is one.
      if (messages.length) {
        connected = true;
        showChat();
        failures = 4;
        banner(t('down_banner'));
        render({ forceBottom: true });
        refreshStatus();
        schedule();
      } else {
        showScreen('📡', t('down_title'), t('down_body'), t('retry'), start);
      }
      return;
    }
    if (res.status === 404) return accessOff();
    const data = await res.json();
    if (!data.paired) return badToken();
    applyLang(data.lang);
    applyTheme(data.theme);
    applyCompanion(data.companion);
    connected = true;
    failures = 0;
    banner('');
    showChat();
    render({ forceBottom: true });
    refreshStatus();
    poll();
  }

  readLink();
  // A new QR opened in the tab that already shows this page only changes the
  // part after '#': no reload, so read it here and connect again.
  window.addEventListener('hashchange', () => {
    if (!/[#&]k=/.test(location.hash)) return;
    readLink();
    clearTimeout(pollTimer);
    connected = false;
    rev = '';
    messages = [];
    seen = new Set();
    loadCache();
    start();
  });
  document.documentElement.lang = lang;
  sendBtn.setAttribute('aria-label', t('send'));
  input.placeholder = t('placeholder', { name: companion.name });
  const draft = store.get(K.draft);
  if (draft) input.value = draft;
  autosize();
  fitViewport();
  if (loadCache() && store.get(K.token)) {
    showChat();
    render({ forceBottom: true });
  }
  start();
})();
