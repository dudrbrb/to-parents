var $ = function(i) { return document.getElementById(i); };

// ── 캘린더 ────────────────────────────────────────────────
var B = [];
var datesRef = null;
var dataReady = false;
var migrationStarted = false;
var vy = new Date().getFullYear(), vm = new Date().getMonth();

function pad(n) { return n < 10 ? '0' + n : '' + n; }
function key(y, m, d) { return y + '-' + pad(m + 1) + '-' + pad(d); }

function isDateKey(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  var parts = value.split('-');
  var date = new Date(+parts[0], +parts[1] - 1, +parts[2]);
  return date.getFullYear() === +parts[0] &&
    date.getMonth() === +parts[1] - 1 &&
    date.getDate() === +parts[2];
}

function setStatus(message, isError) {
  var status = $('sync-status');
  status.textContent = message;
  status.classList.toggle('sync-error', !!isError);
}

function setDate(k, blocked) {
  if (!dataReady || !datesRef) return;
  datesRef.child(k).set(blocked ? true : null).catch(function(error) {
    console.error('날짜 저장 실패:', error);
    setStatus('날짜를 저장하지 못했어요. 인터넷 연결과 Firebase 권한을 확인해 주세요.', true);
  });
}

function migrateLegacyDates(ref) {
  if (migrationStarted) return;
  migrationStarted = true;

  var dates;
  var marker = 'bd-shared-migrated-' + window.firebaseConfig.projectId;
  try {
    if (localStorage.getItem(marker) === '1') return;
    var saved = JSON.parse(localStorage.getItem('bd') || '[]');
    dates = Array.isArray(saved) ? saved.filter(isDateKey) : [];
  } catch (error) {
    console.error('기존 날짜를 읽지 못했습니다:', error);
    setStatus('이 기기에 저장된 이전 날짜를 읽지 못했어요. 브라우저 저장소를 확인해 주세요.', true);
    return;
  }

  Promise.all(dates.map(function(date) {
    return ref.child(date).set(true);
  })).then(function() {
    localStorage.setItem(marker, '1');
    if (dates.length) setStatus('이 기기의 이전 날짜를 공유 일정에 추가했어요.');
  }).catch(function(error) {
    console.error('이전 날짜 동기화 실패:', error);
    setStatus('이전 날짜를 공유 일정에 옮기지 못했어요. 새로고침해 다시 시도해 주세요.', true);
  });
}

function draw() {
  $('ml').textContent = vy + '년 ' + (vm + 1) + '월';
  var h = '';
  '일월화수목금토'.split('').forEach(function(w) { h += '<div class="w">' + w + '</div>'; });
  var f = new Date(vy, vm, 1).getDay(), n = new Date(vy, vm + 1, 0).getDate();
  for (var i = 0; i < f; i++) h += '<span></span>';
  for (var d = 1; d <= n; d++) {
    var k = key(vy, vm, d);
    h += '<button type="button" data-k="' + k + '" class="' + (B.indexOf(k) > -1 ? 'x' : '') + '"' +
      (dataReady ? '' : ' disabled') + '>' + d + '</button>';
  }
  $('cal').innerHTML = h;
  $('blist').innerHTML = B.length
    ? B.map(function(k) {
        var p = k.split('-'), dt = new Date(p[0], p[1] - 1, p[2]);
        return '<li><span>' + p[0] + '년 ' + (+p[1]) + '월 ' + (+p[2]) + '일 (' + '일월화수목금토'[dt.getDay()] + ')</span>' +
          '<button type="button" data-r="' + k + '"' + (dataReady ? '' : ' disabled') + '>✕</button></li>';
      }).join('')
    : '<li class="empty">아직 입력된 날짜가 없어요</li>';
  $('di').disabled = !dataReady;
  $('da').disabled = !dataReady;
}

$('cal').onclick = function(e) {
  var k = e.target.getAttribute('data-k');
  if (k && dataReady) setDate(k, B.indexOf(k) < 0);
};
$('blist').onclick = function(e) {
  var k = e.target.getAttribute('data-r');
  if (k && dataReady) setDate(k, false);
};
$('da').onclick = function() {
  var v = $('di').value;
  if (isDateKey(v) && B.indexOf(v) < 0) {
    setDate(v, true);
    var p = v.split('-'); vy = +p[0]; vm = p[1] - 1;
    draw();
  }
  $('di').value = '';
};
$('pm').onclick = function() { vm--; if (vm < 0) { vm = 11; vy--; } draw(); };
$('nm').onclick = function() { vm++; if (vm > 11) { vm = 0; vy++; } draw(); };

var firebaseConfig = window.firebaseConfig;
var isConfigured = firebaseConfig &&
  firebaseConfig.apiKey && firebaseConfig.apiKey.indexOf('REPLACE_') !== 0 &&
  firebaseConfig.authDomain && firebaseConfig.authDomain.indexOf('REPLACE_') !== 0 &&
  firebaseConfig.databaseURL && firebaseConfig.databaseURL.indexOf('REPLACE_') !== 0 &&
  firebaseConfig.projectId && firebaseConfig.projectId.indexOf('REPLACE_') !== 0 &&
  firebaseConfig.appId && firebaseConfig.appId.indexOf('REPLACE_') !== 0;

if (!isConfigured) {
  setStatus('assets/js/firebase-config.js에 Firebase 웹 앱 설정을 입력해 주세요.', true);
} else {
  try {
    firebase.initializeApp(firebaseConfig);
    var auth = firebase.auth();
    datesRef = firebase.database().ref('blockedDates');

    $('signin').onclick = function() {
      var provider = new firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      auth.signInWithRedirect(provider).catch(function(error) {
        console.error('Google 로그인 실패:', error);
        setStatus('Google 로그인에 실패했어요. Firebase 인증 설정을 확인해 주세요.', true);
      });
    };

    $('signout').onclick = function() {
      auth.signOut().catch(function(error) {
        console.error('로그아웃 실패:', error);
        setStatus('로그아웃하지 못했어요. 다시 시도해 주세요.', true);
      });
    };

    auth.getRedirectResult().catch(function(error) {
      console.error('Google 로그인 결과 처리 실패:', error);
      setStatus('Google 로그인을 완료하지 못했어요. 인증 도메인 설정을 확인해 주세요.', true);
    });

    auth.onAuthStateChanged(function(user) {
      $('signin').hidden = !!user;
      $('signout').hidden = !user;
      migrationStarted = false;

      if (!user) {
        if (datesRef) datesRef.off();
        B = [];
        dataReady = false;
        draw();
        setStatus('공유 일정을 보려면 허용된 Google 계정으로 로그인하세요.');
        return;
      }

      dataReady = false;
      draw();
      setStatus('공유 일정을 불러오는 중입니다.');
      datesRef.off();
      datesRef.on('value', function(snapshot) {
        var stored = snapshot.val() || {};
        B = Object.keys(stored).filter(function(date) {
          return stored[date] === true && isDateKey(date);
        }).sort();
        dataReady = true;
        draw();
        setStatus('실시간으로 공유 중 · ' + (user.email || '로그인됨'));
        migrateLegacyDates(datesRef);
      }, function(error) {
        console.error('공유 일정 읽기 실패:', error);
        B = [];
        dataReady = false;
        draw();
        setStatus('공유 일정에 접근할 수 없어요. 로그인 계정 ' + (user.email || '') +
          '이 Firebase 허용 이메일 목록에 있는지 확인해 주세요.', true);
      });
    }, function(error) {
      console.error('Firebase 로그인 상태 확인 실패:', error);
      setStatus('로그인 상태를 확인하지 못했어요. 페이지를 새로고침해 주세요.', true);
    });
  } catch (error) {
    console.error('Firebase 초기화 실패:', error);
    setStatus('Firebase 초기화에 실패했어요. 웹 앱 설정을 확인해 주세요.', true);
  }
}

draw();

// ── 금 시세 차트 ──────────────────────────────────────────
// 순금 1돈(3.75g) 월별 가격 (단위: 만원)
(function () {
  var canvas = $('gold');
  if (!canvas) return;

  // ===== 여기에 월별 금 시세를 입력하세요 (12개월) =====
  var months = ['24.01', '24.02', '24.03', '24.04', '24.05', '24.06',
                '24.07', '24.08', '24.09', '24.10', '24.11', '24.12'];

  var prices = [19.8, 20.5, 25.2, 24.0, 22.4, 20.0, 18.8,
                19.7, 18.4, 17.2, 15.6, 15.3];  // 순금 1돈 가격 (만원)
  // ===================================================

  new Chart(canvas, {
    type: 'line',
    data: {
      labels: months,
      datasets: [{
        label: '순금 1돈',
        data: prices,
        borderColor: '#e8896f',
        backgroundColor: 'rgba(232, 137, 111, 0.12)',
        borderWidth: 3,
        fill: true,
        tension: 0.35,
        pointRadius: 5,
        pointBackgroundColor: '#e8896f',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointHoverRadius: 7
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(59, 52, 48, 0.92)',
          titleColor: '#f1e9e2',
          bodyColor: '#f1e9e2',
          padding: 10,
          displayColors: false,
          callbacks: {
            title: function(items) { return items[0].label + '월'; },
            label: function(item) { return item.parsed.y.toLocaleString('ko-KR') + '만원'; }
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#8a7d74', font: { size: 11, family: "'Orbit', sans-serif" } }
        },
        y: {
          grid: { color: 'rgba(230, 219, 208, 0.45)' },
          ticks: {
            color: '#8a7d74',
            font: { size: 11, family: "'Orbit', sans-serif" },
            callback: function(v) { return v + '만'; }
          }
        }
      }
    }
  });
})();
