var PHOTOS = [
  'images/1.jpg',  'images/2.jpg',  'images/3.jpg',  'images/4.jpg',
  'images/5.jpg',  'images/6.jpg',  'images/7.jpg',  'images/8.jpg',
  'images/9.jpg',  'images/10.jpg', 'images/11.jpg', 'images/12.jpg',
  'images/13.JPG', 'images/14.JPG', 'images/15.jpg', 'images/16.jpg',
  'images/17.jpg', 'images/18.jpg', 'images/19.jpg', 'images/20.jpg',
  'images/21.jpg', 'images/22.jpg', 'images/23.jpg', 'images/24.jpg',
  'images/25.jpg', 'images/26.jpg', 'images/27.jpg', 'images/28.jpg',
  'images/29.jpg', 'images/30.jpg', 'images/31.jpg', 'images/32.jpg',
  'images/33.jpg', 'images/34.jpg', 'images/35.jpg', 'images/36.jpg'
];
var HERO = 'images/main.jpg';

var $ = function(i) { return document.getElementById(i); };

if (HERO) $('heroPh').innerHTML = '<img src="' + HERO + '" alt="">';

// 메인에서는 처음 9장만 표시
var PREVIEW = 9;
var cur = 0;

function tile(i) {
  return '<div class="ph"><img src="' + PHOTOS[i] + '" alt=""></div>';
}

var g = $('grid');
for (var i = 0; i < PREVIEW; i++) {
  (function(i) {
    var d = document.createElement('div');
    d.innerHTML = tile(i);
    d = d.firstChild;
    d.onclick = function() { openLb(i); };
    g.appendChild(d);
  })(i);
}

function openLb(i) {
  cur = (i + PREVIEW) % PREVIEW;
  $('lbi').innerHTML = tile(cur);
  $('lbc').textContent = (cur + 1) + ' / ' + PREVIEW;
  $('lb').classList.add('on');
}
$('lbx').onclick = function() { $('lb').classList.remove('on'); };
$('lbp').onclick = function() { openLb(cur - 1); };
$('lbn').onclick = function() { openLb(cur + 1); };

// 배경(어두운 영역) 클릭 시 닫기
$('lb').addEventListener('click', function(e) {
  if (e.target === this) $('lb').classList.remove('on');
});

var sx = 0;
$('lb').addEventListener('touchstart', function(e) { sx = e.touches[0].clientX; });
$('lb').addEventListener('touchend', function(e) {
  var d = e.changedTouches[0].clientX - sx;
  if (Math.abs(d) > 40) openLb(cur + (d < 0 ? 1 : -1));
});
