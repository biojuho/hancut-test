// 원스토어 앱 안에서 도는 판. 앱 밖(일반 브라우저)이나 SDK를 못 받은 때에는 그냥 게임만 연다.
const SDK = 'https://h5sdk.onestore.net/lib/v1.2.0/onestore-h5-sdk.min.js';
const wait = (p, ms) => Promise.race([p, new Promise((_, no) => { setTimeout(no, ms, new Error('시간 초과')); })]);
const add = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.body.append(s); });
const call = (name, ...a) => { if (typeof window[name] === 'function') window[name](...a); };

let sdk = null, silent = false, live = false;
// 멈출 때는 장사도 소리도 함께 멈춘다. 다시 여는 단추는 손님이 직접 누른다
const stop = () => { if (!live) return; call('pause'); call('music', false); };
const applySilent = (v) => { silent = v; if (live) call('hostSilent', v); };

window.HC = {}; // 순위표는 없다. 자랑하기는 게임이 브라우저 공유 창을 쓴다
async function connect() {
  const { createSDK } = await wait(import(SDK), 4000);
  const s = createSDK();
  s.on('pause', stop);
  s.on('resume', (ev) => { if (ev && typeof ev.ringerSilent === 'boolean') applySilent(ev.ringerSilent); });
  s.on('exit', () => { if (live) call('save'); });
  const info = await wait(s.initializeAsync(), 5000);
  if (!info || info.err) return;
  sdk = s; silent = !!info.ringerSilent;
  const a = info.safeArea || {}, r = document.documentElement.style;
  if (a.top) r.setProperty('--st', `${a.top}px`);
  if (a.bottom) r.setProperty('--sb', `${a.bottom}px`);
  window.HC.close = () => { call('save'); s.quit(); };
}

(async () => {
  try { await connect(); } catch (e) { console.info('원스토어 앱 밖에서 열림:', e.reason || e.message); }
  const step = (n) => { if (sdk) sdk.setLoadingProgress(n); };
  step(30); await add('./art.js');
  step(70); await add('./story.js'); await add('./game.js');
  live = true; if (silent) applySilent(true);
  step(100);
  if (sdk) sdk.startGameAsync().catch((e) => console.error('시작 알림 실패', e.reason, e.message));
})();
