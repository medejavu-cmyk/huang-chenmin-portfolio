document.documentElement.classList.add('js');
window.addEventListener('pageshow', () => document.body.classList.remove('is-entering'));
document.querySelectorAll('[data-enter]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    event.preventDefault();
    document.body.classList.add('is-entering');
    window.setTimeout(() => { window.location.href = link.href; }, 380);
  });
});

const menuButton = document.querySelector('.menu-button');
const menu = document.querySelector('#site-menu');

menuButton?.addEventListener('click', () => {
  const open = menu?.classList.toggle('open') ?? false;
  menuButton.setAttribute('aria-expanded', String(open));
});

menu?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menu.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
  });
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((item) => observer.observe(item));
} else {
  document.querySelectorAll('.reveal').forEach((item) => item.classList.add('is-visible'));
}

document.querySelectorAll('[data-year]').forEach((item) => {
  item.textContent = String(new Date().getFullYear());
});

const qrGallery = document.querySelector('.practice-qr-grid');
if (qrGallery) {
  const cards = [...qrGallery.querySelectorAll('.practice-qr-card')];
  const previous = document.querySelector('[data-qr-prev]');
  const next = document.querySelector('[data-qr-next]');
  let page = 0;
  let wheelTime = 0;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function update() {
    cards.forEach((card, i) => card.classList.toggle('is-active', i === page));
    document.querySelector('[data-qr-status]').textContent = `${page + 1} / ${cards.length}`;
    previous.disabled = page === 0;
    next.disabled = page === cards.length - 1;
  }
  function go(index) {
    page = Math.max(0, Math.min(cards.length - 1, index));
    const card = cards[page];
    qrGallery.scrollTo({left: qrGallery.scrollLeft + card.getBoundingClientRect().left - qrGallery.getBoundingClientRect().left - (qrGallery.clientWidth - card.offsetWidth) / 2, behavior: reduced ? 'instant' : 'smooth'});
    update();
  }
  previous.addEventListener('click', () => go(page - 1));
  next.addEventListener('click', () => go(page + 1));
  qrGallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault(); go(page + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  qrGallery.addEventListener('wheel', event => {
    if (event.ctrlKey) return;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (Math.abs(delta) < 3) return;
    const direction = Math.sign(delta);
    if ((page === 0 && direction < 0) || (page === cards.length - 1 && direction > 0)) return;
    event.preventDefault();
    if (Date.now() - wheelTime < 450) return;
    wheelTime = Date.now(); go(page + direction);
  }, {passive: false});
  qrGallery.addEventListener('scroll', () => {
    const center = qrGallery.getBoundingClientRect().left + qrGallery.clientWidth / 2;
    page = cards.reduce((best, card, i) => Math.abs(card.getBoundingClientRect().left + card.offsetWidth / 2 - center) < Math.abs(cards[best].getBoundingClientRect().left + cards[best].offsetWidth / 2 - center) ? i : best, 0);
    update();
  }, {passive:true});
  update();
}

const qrDialog = document.querySelector('.qr-dialog');
if (qrDialog) {
  const preview = qrDialog.querySelector('.qr-dialog-image');
  let trigger = null;
  let previousOverflow = '';
  document.querySelectorAll('.practice-qr-card').forEach(card => {
    card.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = card;
      preview.src = card.href;
      preview.alt = card.querySelector('img').alt;
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      qrDialog.showModal();
    });
  });
  qrDialog.querySelector('.qr-dialog-close').addEventListener('click', () => qrDialog.close());
  qrDialog.addEventListener('click', event => {
    const bounds = qrDialog.getBoundingClientRect();
    if (event.target === qrDialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) qrDialog.close();
  });
  qrDialog.addEventListener('close', () => {
    document.body.style.overflow = previousOverflow;
    preview.removeAttribute('src');
    trigger?.focus({preventScroll:true});
  });
}

// 足球标注统计（球员、裁判、守门员、足球）
const splits = [[6229,718,235,272],[4997,574,189,215],[853,101,32,39],[379,43,14,18]];
const splitButtons = document.querySelectorAll('[data-split]');
splitButtons.forEach(button => button.addEventListener('click', () => {
  const data = splits[Number(button.dataset.split)];
  splitButtons.forEach(item => item.setAttribute('aria-pressed', String(button === item)));
  document.querySelectorAll('.barline').forEach((row, index) => {
    row.querySelector('i').style.width = (100 * data[index] / Math.max(...data)) + '%';
    row.querySelector('b').textContent = data[index].toLocaleString('en-US');
  });
  document.querySelector('#total').textContent = '共 ' + data.reduce((a, b) => a+b).toLocaleString('en-US') + ' 个标注框';
}));

// 使用 woto-video-agent/examples/demo.txt 的四行示例。
const lookup = document.querySelector('#lookup');
if (lookup) {
  const transcript = [
  "这是一个原创演示文本，不包含真实客户资料。",
  "本项目将字幕或语音转写文本切分为片段，并依据问题检索相关内容。",
  "配置模型服务后，系统把检索到的文本发送给模型生成回答。",
  "没有配置模型服务时，系统展示本地检索片段。"
];
  function tokens(text) {
    const terms = new Set(text.toLowerCase().match(/[a-z0-9_]+/g) || []);
    for (let n = 0; n < text.length-1; n++) {
      if (/[一-鿿]/.test(text[n])) terms.add(text.slice(n, n+2));
    }
    return terms;
  }
  const query = document.querySelector('#query');
  function rank() {
    const phrase = query.value.trim();
    const q = tokens(phrase);
    const hits = transcript.map((line, i) => {
      const words = tokens(line);
      const overlap = [...q].filter(t => words.has(t)).length;
      return {i, line, score:q.size ? overlap / q.size + Number(line.includes(phrase)) : 0};
    }).filter(item => item.score > 0).sort((a, b) => b.score - a.score);
    document.querySelector('#matches').textContent = hits.length ?
      hits.map(item => '片段 0' + (item.i+1) + '　' + item.line).join('\n') :
      '没有匹配到片段。请试试“转写”或“检索”。';
  }
  document.querySelectorAll('[data-prompt]').forEach(button => button.addEventListener('click', () => {
    query.value = button.textContent;
    rank();
  }));
  lookup.addEventListener('submit', event => { event.preventDefault(); rank(); });
  rank();
}

const frames = [...document.querySelectorAll('.frames button')];
frames.forEach(frame => frame.addEventListener('click', () => {
  frame.setAttribute('aria-pressed', String(frame.getAttribute('aria-pressed') !== 'true'));
  const count = frames.filter(item => item.getAttribute('aria-pressed') === 'true').length;
  const verdict = frames[9].getAttribute('aria-pressed') !== 'true' ? '当前帧没有候选框。' :
    (count >= 6 ? '当前框通过确认。' : '命中不足 6 帧，当前框未通过。');
  document.querySelector('#verdict').textContent = count + ' / 10 帧命中，' + verdict;
}));

const slider = document.querySelector('#grey');
if (slider) {
  function updatePixel() {
    const t = Number(slider.value) / 100;
    document.querySelector('#pix').textContent = t.toFixed(2);
    [Math.floor(t), Math.floor(t * 255)].forEach((value,i) => {
      const sample = document.querySelector(i ? '#after' : '#before');
      sample.textContent = value;
      sample.style.background = 'rgb(' + [value,value,value].join(',') + ')';
      sample.style.color = value < 118 ? '#fff' : '#000';
    });
  }
  slider.addEventListener('input', updatePixel);
  updatePixel();
}
const ack = document.querySelector('#ack');
if (ack) {
  let client = 0;
  document.querySelector('#connect').addEventListener('click', () => {
    client++;
    ack.textContent = '客户端 ' + client + ' 已连接，子进程返回序号 ' + client + '。';
  });
  document.querySelector('#reset').addEventListener('click', () => {
    client = 0;
    ack.textContent = '尚未连接';
  });
}
