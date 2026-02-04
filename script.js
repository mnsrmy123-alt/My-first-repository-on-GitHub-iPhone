// 平滑滚动到锚点
document.querySelectorAll('[data-scroll]').forEach(a => {
  a.addEventListener('click', e => {
    const href = a.getAttribute('href');
    if (href && href.startsWith('#')) {
      e.preventDefault();
      const target = document.querySelector(href);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// 滚动时导航栏通透度变化
const navbar = document.querySelector('.navbar');
const onScroll = () => {
  if (!navbar) return;
  const scrolled = window.scrollY > 24;
  navbar.classList.toggle('scrolled', scrolled);
};
window.addEventListener('scroll', onScroll);
onScroll();

// 视差：Hero 内容随滚动轻微位移
const heroContent = document.querySelector('.hero-content');
window.addEventListener('scroll', () => {
  if (!heroContent) return;
  const y = Math.min(window.scrollY * 0.12, 40);
  heroContent.style.transform = `translateY(${y}px)`;
});

// 进入视口时 reveal 动效
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('show');
  });
}, { threshold: 0.15 });
document.querySelectorAll('.section, .feature-card').forEach(el => {
  el.classList.add('reveal');
  io.observe(el);
});

// 子导航滚动高亮（ScrollSpy）
const subnavLinks = Array.from(document.querySelectorAll('.subnav a'));
const sectionIds = subnavLinks.map(a => a.getAttribute('href')).filter(Boolean);
const spyObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    const id = `#${entry.target.id}`;
    if (entry.isIntersecting && sectionIds.includes(id)) {
      subnavLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === id));
    }
  });
}, { threshold: 0.6 });
document.querySelectorAll('section[id]').forEach(sec => spyObserver.observe(sec));

// 配色切换：更新详情区与模态中的机身填充色
const updatePhoneColor = (hex) => {
  document.querySelectorAll('.body-fill').forEach(el => { el.setAttribute('fill', hex); el.style.fill = hex; });
};
document.querySelectorAll('.swatch').forEach(btn => {
  btn.addEventListener('click', () => {
    const hex = btn.dataset.color;
    updatePhoneColor(hex);
  });
});

// 图库缩略图点击：打开模态并加载真实图片
const modal = document.querySelector('.modal');
const modalPhoto = document.querySelector('.modal-photo');

const filterMap = {
  none: 'none',
  black: 'brightness(0.8) saturate(0.6)',
  desert: 'sepia(0.6) hue-rotate(330deg) saturate(1.2) brightness(1.05)'
};

const openModal = (imgSrc, filterKey = 'none') => {
  if (modalPhoto) {
    modalPhoto.src = imgSrc;
    modalPhoto.style.filter = filterMap[filterKey] || 'none';
  }
  modal?.classList.add('show');
  modal?.setAttribute('aria-hidden', 'false');
};
const closeModal = () => {
  modal?.classList.remove('show');
  modal?.setAttribute('aria-hidden', 'true');
};

document.querySelectorAll('.thumb').forEach(btn => {
  btn.addEventListener('click', () => {
    const src = btn.dataset.img;
    const filterKey = btn.dataset.filter || 'none';
    openModal(src, filterKey);
  });
});

document.querySelectorAll('[data-close]').forEach(el => {
  el.addEventListener('click', closeModal);
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

// 360 Viewer：拖拽旋转与壁纸切换
(() => {
  const phone = document.getElementById('phone3d');
  if (!phone) return;
  let rx = 0, ry = 0, dragging = false, lastX = 0, lastY = 0;
  const setTransform = () => { phone.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`; };
  const onDown = (x, y) => { dragging = true; lastX = x; lastY = y; };
  const onMove = (x, y) => {
    if (!dragging) return;
    const dx = x - lastX; const dy = y - lastY;
    ry += dx * 0.4; rx -= dy * 0.4;
    rx = Math.max(-60, Math.min(60, rx));
    setTransform(); lastX = x; lastY = y;
  };
  const onUp = () => { dragging = false; };
  phone.addEventListener('mousedown', e => onDown(e.clientX, e.clientY));
  window.addEventListener('mousemove', e => onMove(e.clientX, e.clientY));
  window.addEventListener('mouseup', onUp);
  phone.addEventListener('touchstart', e => { const t=e.touches[0]; onDown(t.clientX, t.clientY); }, {passive:true});
  window.addEventListener('touchmove', e => { const t=e.touches[0]; onMove(t.clientX, t.clientY); }, {passive:true});
  window.addEventListener('touchend', onUp);

  const setWallpaper = (key) => {
    phone.classList.toggle('wallpaper-ios17', key === 'ios17');
    phone.classList.toggle('wallpaper-ios16', key === 'ios16');
    const screen = document.querySelector('.iphone-svg .screen');
    if (screen) {
      screen.setAttribute('style', `fill:url(#${key === 'ios17' ? 'ios17Gradient' : 'ios16Gradient'})`);
    }
  };
  setWallpaper('ios17');
  document.querySelectorAll('.wallpaper-toggle .option').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.wallpaper-toggle .option').forEach(o => o.classList.remove('selected'));
      btn.classList.add('selected');
      const key = btn.dataset.wallpaper || 'ios17';
      setWallpaper(key);
      // mini 前视图壁纸同步
      const miniFront = document.getElementById('mini-front');
      if (miniFront) {
        miniFront.classList.toggle('wallpaper-ios17', key === 'ios17');
        miniFront.classList.toggle('wallpaper-ios16', key === 'ios16');
        // 使用伪元素::before背景，不需要额外设置
      }
    });
  });
})();

// 购买区：配色与容量选择联动价格
const finishOptions = document.querySelectorAll('.finish-list .option');
const capacityOptions = document.querySelectorAll('.capacity-list .option');
const priceEl = document.getElementById('price');
const basePrice = 8999;

finishOptions.forEach(opt => {
  opt.addEventListener('click', () => {
    finishOptions.forEach(o => o.classList.remove('selected'));
    opt.classList.add('selected');
    const hex = opt.dataset.color;
    updatePhoneColor(hex);
    const phone3d = document.getElementById('phone3d');
    phone3d?.style.setProperty('--body-color', hex);
    // 同步 mini 预览的底色
    document.querySelectorAll('.back-mini').forEach(el => {
      el.setAttribute('style', `background: linear-gradient(180deg, rgba(255,255,255,0.06), rgba(0,0,0,0.12)), linear-gradient(180deg, ${hex}, #0d0d0d);`);
    });
  });
});

const updatePrice = () => {
  const capSelected = document.querySelector('.capacity-list .option.selected');
  const delta = capSelected ? Number(capSelected.dataset.priceDelta || 0) : 0;
  priceEl.textContent = String(basePrice + delta);
};

capacityOptions.forEach(opt => {
  opt.addEventListener('click', () => {
    capacityOptions.forEach(o => o.classList.remove('selected'));
    opt.classList.add('selected');
    updatePrice();
  });
});
updatePrice();
