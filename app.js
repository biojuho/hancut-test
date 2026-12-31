// 아침 한 컷 시제품. 이름과 기록은 이 휴대폰 안에만 남고 어디로도 보내지 않는다.
(function () {
  var C = window.CARDS, KEY = 'hancut1', root = document.getElementById('app');
  var store = read();
  var q = new URLSearchParams(location.search);
  var pageCard = +(document.documentElement.dataset.card || q.get('c')) || 0; if (!C[pageCard - 1]) pageCard = 0;      // 카드 링크로 열면 1~7
  var got = pageCard > 0;                                          // 받은 사람 화면
  var today = dayNo();
  var ORD = ['', '첫', '두', '세', '네', '다섯', '여섯', '일곱'];
  var draft = { name: '', pick: 0, own: '' };

  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  function log(what, n) {                                          // 누른 단추와 시각만. 이름과 글은 적지 않는다
    (store.log = store.log || []).push([new Date().toISOString(), what, n || 0]);
    if (store.log.length > 500) store.log.shift();
    save();
  }
  function dayNo() {
    var d = +q.get('d'); if (d >= 1 && d <= C.length) return d;
    var kst = Math.floor((Date.now() + 9 * 36e5) / 864e5), s = Math.floor(Date.parse(window.START + 'T00:00:00Z') / 864e5);
    return Math.min(C.length, Math.max(1, kst - s + 1));
  }
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') e.textContent = attrs[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function show(kids) { root.replaceChildren.apply(root, kids); scrollTo(0, 0); }
  function picture(c) {
    return el('figure', {}, [el('img', { src: 'img/' + c.n + '.webp', alt: c.alt, width: 1024, height: 1024 }), el('small', { text: 'AI로 그린 그림' })]);
  }
  function go(view, n) { history.pushState({ v: view, n: n }, ''); draw({ v: view, n: n }); }

  function draw(s) {
    if (s.v === 'send') return send(C[s.n - 1], s.reply);
    if (s.v === 'done') return done(C[s.n - 1]);
    if (s.v === 'past') return past();
    if (s.v === 'log') return records();
    return card(C[s.n - 1], s.got);
  }

  function card(c, isGot) {
    var isToday = c.n === today && !isGot;
    show([
      isGot && el('p', { class: 'note', text: '안부 카드가 왔어요' }),
      picture(c),
      el('div', { class: 'pad' }, [
        el('p', { class: 'day', text: (isToday ? '오늘 카드 · ' : '') + ORD[c.n] + ' 번째 아침' }),
        el('h1', { text: c.line }),
        isGot
          ? el('button', { class: 'go', text: '답장 보내기', onclick: function () { log('답장단추', c.n); reply(); } })
          : el('button', { class: 'go', text: '이 카드 보내기', onclick: function () { log('보내기단추', c.n); go('send', c.n); } }),
        (isGot ? c.n : today) > 1 && el('button', { class: 'second', text: isGot ? '앞 이야기 보기' : '지난 카드 보기', onclick: function () { log('지난카드', c.n); go('past', 0); } }),
        !isGot && c.n !== today && el('button', { class: 'second', text: '오늘 카드로', onclick: function () { go('card', today); } })
      ])
    ].filter(Boolean));
  }
  function reply() { var s = { v: 'send', n: today, reply: true }; history.pushState(s, ''); draw(s); }

  function words(c, isReply) {
    return isReply
      ? ['잘 받았어요. 저는 잘 지내요.', c.hi, '고마워. 나도 잘 있어.']
      : [c.hi, '밥은 드셨어요?', '밥은 먹었니?'];
  }
  function letter(c, isReply) {
    var w = words(c, isReply), hi = draft.pick < w.length ? w[draft.pick] : draft.own.trim();
    var nm = draft.name.trim();
    return (nm ? nm + ', ' : '') + hi + '\n\n' + c.line + '\n아래 그림을 누르면 카드가 열려요.';
  }
  function send(c, isReply) {
    var w = words(c, isReply), view = el('p', { class: 'letter' }), warn = el('p', { class: 'warn', role: 'status' }), nameWarn = el('p', { class: 'warn', id: 'nmw', role: 'status' });
    var name = el('input', { type: 'text', id: 'nm', maxlength: 12, autocomplete: 'off', placeholder: '예: 영희 언니', oninput: function () { draft.name = name.value; warn.textContent = nameWarn.textContent = ''; fill(); } });
    var own = el('input', { type: 'text', maxlength: 60, 'aria-label': '하고 싶은 말', placeholder: '하고 싶은 말을 써 주세요', oninput: function () { draft.own = own.value; warn.textContent = ''; fill(); } });
    name.value = draft.name; own.value = draft.own;
    var picks = w.concat(['직접 쓰기']).map(function (t, i) {
      return el('button', { class: 'pick', type: 'button', role: 'radio', text: t, onclick: function () { draft.pick = i; fill(); if (i === w.length) own.focus(); } });
    });
    function fill() {
      picks.forEach(function (p, i) { p.setAttribute('aria-checked', String(i === draft.pick)); });
      own.style.display = draft.pick === w.length ? '' : 'none';
      view.textContent = letter(c, isReply);
    }
    var recent = (store.names || []).map(function (n) {
      return el('button', { class: 'chip', type: 'button', text: n, onclick: function () { name.value = draft.name = n; warn.textContent = nameWarn.textContent = ''; fill(); } });
    });
    own.style.marginTop = '8px';
    show([el('div', { class: 'pad' }, [
      el('h2', {}, [el('label', { for: 'nm', text: '누구에게 보낼까요?' })]), name, nameWarn,
      recent.length ? el('div', { class: 'row' }, recent) : null,
      el('h2', { id: 'say', text: '뭐라고 할까요?' }),
      el('div', { role: 'radiogroup', 'aria-labelledby': 'say' }, picks), own,
      el('h2', { text: '이렇게 가요' }), view,
      el('div', { class: 'bar' }, [warn, el('button', { class: 'go', text: '카카오톡으로 보내기', onclick: function () {
        if (!draft.name.trim()) { nameWarn.textContent = '받는 분을 먼저 적어 주세요.'; name.focus(); return; }
        if (draft.pick === w.length && !draft.own.trim()) { warn.textContent = '하고 싶은 말을 적어 주세요.'; own.focus(); return; }
        share(c, isReply, warn);
      } })])
    ])]);
    fill();
  }
  function link(c) { return new URL('c' + c.n + '.html', location.href.split(/[?#]/)[0]).href; }
  function share(c, isReply, warn) {
    var text = letter(c, isReply), url = link(c), kind = isReply ? '답장' : '보내기';
    log(kind + '_누름', c.n);
    function ok() {
      var n = draft.name.trim();
      store.names = [n].concat((store.names || []).filter(function (x) { return x !== n; })).slice(0, 5); save();
      log(kind + '_끝', c.n); draft = { name: '', pick: 0, own: '' };
      history.replaceState({ v: 'done', n: c.n }, ''); draw({ v: 'done', n: c.n });
    }
    if (window.HC) {                                               // 토스 앱 안: 토스 공유 링크와 공유 창을 쓴다
      window.HC.share(c.n, text).then(ok, function () {
        log(kind + '_실패', c.n);
        warn.textContent = '보내는 창이 열리지 않았어요. 한 번 더 눌러 주세요.';
      });
    } else if (navigator.share) {
      navigator.share({ text: text, url: url }).then(ok, function (e) {
        log(kind + '_취소', c.n);
        warn.textContent = e && e.name === 'AbortError' ? '아직 보내지 않았어요. 다시 누르면 보낼 수 있어요.' : '보내는 창이 열리지 않았어요. 한 번 더 눌러 주세요.';
      });
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text + '\n' + url).then(function () {
        log(kind + '_복사', c.n);
        warn.textContent = '글을 복사했어요. 카카오톡 대화방에 붙여 넣어 주세요.';
      }, function () { warn.textContent = '이 휴대폰에서는 보내는 창을 열 수 없어요.'; });
    } else warn.textContent = '이 휴대폰에서는 보내는 창을 열 수 없어요.';
  }
  function done(c) {
    show([el('div', { class: 'pad' }, [
      el('h1', { text: '받는 분을 골라 보내셨나요?', style: 'margin-top:28px' }),
      el('p', { class: 'sub', text: today < C.length ? '다음 이야기는 내일 아침에 나와요.' : '일곱 번째 아침까지 다 보셨어요.' }),
      el('button', { class: 'go', text: '다른 분께도 보내기', onclick: function () { log('또보내기', c.n); go('send', c.n); } }),
      el('button', { class: 'second', text: '오늘 카드로', onclick: function () { go('card', today); } }),
      !window.HC && el('h2', { text: '내일 쉽게 찾으려면' }),
      !window.HC && el('p', { text: '크롬이나 사파리로 열고 메뉴에서 「홈 화면에 추가」를 눌러 두세요.' })
    ])]);
  }
  function past() {
    show([el('div', { class: 'pad' }, [
      el('h1', { text: '지난 카드', style: 'margin-top:24px' }),
      el('ul', { class: 'list' }, C.slice(0, Math.max(today, pageCard)).map(function (c) {
        return el('li', {}, [el('button', { onclick: function () { go('card', c.n); } }, [
          el('img', { src: 'img/t' + c.n + '.webp', alt: '', width: 104, height: 104 }),
          el('div', {}, [el('span', { text: ORD[c.n] + ' 번째 아침' }), document.createTextNode(c.line)])
        ])]);
      })),
      el('button', { class: 'second', text: '오늘 카드로', onclick: function () { go('card', today); } })
    ])]);
  }
  function records() {                                             // 시험 진행하는 사람만 본다: 주소 끝에 ?log=1
    var L = store.log || [];
    show([el('div', { class: 'pad' }, [
      el('h1', { text: '이 휴대폰에 남은 기록', style: 'margin-top:24px' }),
      el('p', { class: 'sub', text: '누른 단추와 시각만 있습니다. 이름과 글은 적지 않습니다.' }),
      el('p', { class: 'log', text: L.length ? L.map(function (r) {
        return new Date(r[0]).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', hour12: false }) + '  ' + r[1] + '  카드' + r[2];
      }).join('\n') : '아직 없습니다' })
    ])]);
  }

  var first = q.get('log') ? { v: 'log', n: 0 } : { v: 'card', n: pageCard || today, got: got };
  history.replaceState(first, '');
  addEventListener('popstate', function (e) { draw(e.state || first); });
  if (first.v === 'card') log(got ? '받은카드_열기' : '열기', first.n);
  draw(first);
})();
