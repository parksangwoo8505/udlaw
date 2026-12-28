/**
 * 법무법인 의담 홈페이지 상담 신청 → '상담 접수' 시트 연동
 *
 * 설치 (실제 홈페이지를 올릴 때 한 번만)
 * 1. '법무법인 의담 상담 접수 관리' 시트에서 [확장 프로그램] > [Apps Script]를 엽니다.
 * 2. 기본 코드를 지우고 이 파일 내용을 붙여 넣은 뒤 저장합니다.
 * 3. [배포] > [새 배포] > 유형 '웹 앱'
 *    - 실행 계정: 나
 *    - 액세스 권한이 있는 사용자: 모든 사용자
 * 4. 권한 승인 후 나오는 '웹 앱 URL'을 홈페이지 신청 칸에 연결합니다.
 *
 * 신청 칸에서 보내는 값
 *   name(이름·회사명), phone(연락처), field(상담 분야·채권 종류), amount(채권 금액),
 *   message(신청 내용), consent('yes'), source('main' 또는 'debt'),
 *   website(스팸 방지용 숨은 칸, 사람에게는 보이지 않음)
 *
 * 홈페이지 쪽 전송 예시
 *   fetch(웹앱URL, { method: 'POST', mode: 'no-cors',
 *                     body: new URLSearchParams(new FormData(form)) });
 */

const SHEET_NAME = '상담 접수';
const NOTIFY_EMAIL = '';   // 비워 두면 이 시트 소유자 메일로 알림. 여러 명이면 쉼표로 구분.

function doPost(e) {
  const p = (e && e.parameter) || {};

  if (p.website) return json_({ ok: true });                 // 스팸 봇이 숨은 칸을 채운 경우
  if (p.consent !== 'yes') return json_({ ok: false, error: 'consent' });

  const name = clean_(p.name, 50);
  const phone = clean_(p.phone, 30);
  if (!name || !phone) return json_({ ok: false, error: 'required' });

  const source = p.source === 'debt' ? '채권추심 사이트' : '의담 홈페이지';
  const field = clean_(p.field, 30);
  const amount = clean_(p.amount, 30);
  const message = clean_(p.message, 2000);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  let row;
  try {
    const sh = SpreadsheetApp.getActive().getSheetByName(SHEET_NAME);
    row = sh.getLastRow() + 1;
    sh.getRange(row, 4).setNumberFormat('@');                // 연락처는 글자로 저장
    sh.getRange(row, 6).setNumberFormat('@');                // 채권 금액도 글자로 저장
    sh.getRange(row, 1, 1, 8).setValues([[
      new Date(), source, name, phone, field, amount, message, '신규'
    ]]);
  } finally {
    lock.releaseLock();
  }

  const to = NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();
  const url = SpreadsheetApp.getActive().getUrl();
  MailApp.sendEmail({
    to: to,
    subject: '[의담] 새 상담 신청 - ' + name + ' (' + (field || source) + ')',
    body:
      '새 상담 신청이 접수되었습니다.\n\n' +
      '경로: ' + source + '\n' +
      '이름: ' + name + '\n' +
      '연락처: ' + phone + '\n' +
      '분야: ' + field + '\n' +
      (amount ? '채권 금액: ' + amount + '\n' : '') +
      '내용:\n' + message + '\n\n' +
      '답변 초안은 다음 정시 작업에서 시트에 작성됩니다.\n' +
      '관리 시트: ' + url + ' (' + row + '행)'
  });

  return json_({ ok: true });
}

// 앞뒤 공백 제거, 길이 제한, 수식으로 해석될 수 있는 첫 글자 차단
function clean_(v, max) {
  let s = String(v == null ? '' : v).trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
