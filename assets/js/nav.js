(function () {
  // 현재 페이지 파일명
  var page = location.pathname.split('/').pop() || 'index.html';

  var links = [
    { href: 'index.html',   label: '메인' },
    { href: 'prep.html',    label: '함께 준비하기' },
    { href: 'menu.html',    label: '오늘의 메뉴' },
    { href: 'gallery.html', label: '갤러리' },
  ];

  // navbar 내부 채우기
  var navbar = document.querySelector('.navbar');
  if (navbar) {
    navbar.innerHTML =
      '<a class="logo" href="index.html">MAIN</a>' +
      '<button class="hamburger" id="hamBtn" aria-label="메뉴">' +
        '<span></span><span></span><span></span>' +
      '</button>';
  }

  // overlay 생성 및 body에 삽입
  var overlay = document.createElement('div');
  overlay.className = 'nav-overlay';
  overlay.id = 'navOverlay';
  links.forEach(function (item) {
    var a = document.createElement('a');
    a.href = item.href;
    a.textContent = item.label;
    if (item.href === page) a.classList.add('active');
    overlay.appendChild(a);
  });
  document.body.insertBefore(overlay, document.body.firstChild);

  // 햄버거 토글
  var btn = document.getElementById('hamBtn');
  btn.addEventListener('click', function () {
    var isOpen = overlay.classList.toggle('open');
    btn.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // 링크 클릭 시 닫기
  overlay.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      overlay.classList.remove('open');
      btn.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
})();
