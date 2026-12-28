/* 법무법인 의담 홈페이지 공통 스크립트 */
(function () {
  // 상담 신청을 받을 구글 Apps Script 웹 앱 주소. 설치 후 여기에 넣으면 신청이 시트로 들어갑니다.
  var ENDPOINT = '';
  var PHONE = '031-8042-2441';

  // 휴대폰 메뉴: 링크를 누르면 메뉴를 닫습니다.
  document.querySelectorAll('details.mnav a').forEach(function (a) {
    a.addEventListener('click', function () {
      var d = a.closest('details');
      if (d) d.open = false;
    });
  });

  // 상담 신청
  document.querySelectorAll('form[data-consult]').forEach(function (form) {
    var msg = form.querySelector('.form-msg');
    var btn = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name.value.trim();
      var phone = form.elements.phone.value.trim();
      if (!name || !phone) { msg.textContent = '이름과 연락처를 적어 주세요.'; return; }
      if (!form.elements.consent.checked) { msg.textContent = '개인정보 수집·이용에 동의해 주세요.'; return; }
      if (!ENDPOINT) { msg.textContent = '온라인 신청을 준비하고 있습니다. 전화 ' + PHONE + '로 연락해 주세요.'; return; }
      btn.disabled = true;
      msg.textContent = '보내는 중입니다.';
      fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(new FormData(form)) })
        .then(function () {
          form.reset();
          msg.textContent = '신청이 접수되었습니다. 확인한 뒤 연락드리겠습니다.';
        })
        .catch(function () {
          msg.textContent = '보내지 못했습니다. 전화 ' + PHONE + '로 연락해 주세요.';
        })
        .then(function () { btn.disabled = false; });
    });
  });

  // 소멸시효 계산기 (채권추심 페이지)
  var kind = document.getElementById('lim-kind');
  var base = document.getElementById('lim-base');
  if (kind && base) {
    var YEARS = { goods: 3, construction: 3, rent: 3, commercial: 5, civil: 10, judgment: 10 };
    var DAYS = ['일', '월', '화', '수', '목', '금', '토'];
    var box = document.getElementById('lim-result');
    var empty = document.getElementById('lim-empty');
    var calc = function () {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(base.value);
      if (!m) { box.hidden = true; empty.hidden = false; return; }
      var years = YEARS[kind.value] || 3;
      var y = +m[1], mo = +m[2] - 1, d = +m[3];
      var end = new Date(y + years, mo, d);
      if (end.getMonth() !== mo) end = new Date(y + years, mo + 1, 0);
      while (end.getDay() === 0 || end.getDay() === 6) end = new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1);
      var now = new Date();
      var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      var left = Math.round((end - today) / 86400000);
      var text, color = '#B42318';
      if (left > 0) {
        text = '오늘 기준 ' + left + '일 남았습니다.';
        if (left <= 180) text += ' 6개월 이내이니 서둘러 상담하세요.'; else color = '#26338A';
      } else if (left === 0) {
        text = '오늘이 만료 예정일입니다. 바로 상담하세요.';
      } else {
        text = '만료 예정일이 ' + (-left) + '일 지났습니다. 그 뒤 일부 변제나 채무 인정이 있었다면 다시 계산해야 하니 상담으로 확인하세요.';
      }
      document.getElementById('lim-years').textContent = years;
      document.getElementById('lim-end').textContent = end.getFullYear() + '년 ' + (end.getMonth() + 1) + '월 ' + end.getDate() + '일(' + DAYS[end.getDay()] + ')';
      var r = document.getElementById('lim-remain');
      r.textContent = text;
      r.style.color = color;
      box.hidden = false;
      empty.hidden = true;
    };
    kind.addEventListener('change', calc);
    base.addEventListener('change', calc);
    base.addEventListener('input', calc);
  }
})();
