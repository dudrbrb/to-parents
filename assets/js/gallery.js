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

var $ = function(i) { return document.getElementById(i); };
var N = PHOTOS.length, cur = 0;

function tile(i) {
  return '<div class="ph"><img src="' + PHOTOS[i] + '" alt=""></div>';
}

var g = $('grid');
for (var i = 0; i < N; i++) {
  (function(i) {
    var d = document.createElement('div');
    d.innerHTML = tile(i);
    d = d.firstChild;
    d.onclick = function() { openLb(i); };
    g.appendChild(d);
  })(i);
}

var slideWrapper = $('lbi').querySelector('.swiper-wrapper');
for (var j = 0; j < N; j++) {
  var slide = document.createElement('div');
  var image = document.createElement('img');
  slide.className = 'swiper-slide';
  image.src = PHOTOS[j];
  image.alt = '';
  slide.appendChild(image);
  slideWrapper.appendChild(slide);
}

var swiper = new Swiper('#lbi', {
  init: false,
  loop: true,
  navigation: {
    prevEl: '#lbp',
    nextEl: '#lbn'
  },
  on: {
    slideChange: function() {
      cur = this.realIndex;
      $('lbc').textContent = (cur + 1) + ' / ' + N;
    }
  }
});

function openLb(i) {
  cur = (i + N) % N;
  $('lb').classList.add('on');
  if (!swiper.initialized) {
    swiper.init();
  } else {
    swiper.update();
  }
  swiper.slideToLoop(cur, 0, false);
  $('lbc').textContent = (cur + 1) + ' / ' + N;
}
$('lbClose').onclick = function() { $('lb').classList.remove('on'); };

// 배경(어두운 영역) 클릭 시 닫기
$('lb').addEventListener('click', function(e) {
  if (e.target === this) $('lb').classList.remove('on');
});
