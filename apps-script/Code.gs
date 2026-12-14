/**
 * 바람이좋은집 (breezehouse.kr) 홈페이지 문의 접수
 * 홈페이지 문의 폼이 보낸 JSON을 받아 dorl2646@naver.com 으로 메일을 보냅니다.
 * 웹 앱 배포 설정: 실행 - 나 / 액세스 - 모든 사용자
 */
var TO_EMAIL = 'dorl2646@naver.com';

function doGet(e) {
  return out_({ ok: true, service: 'breezehouse-inquiry' });
}

function doPost(e) {
  var p = parse_(e);
  var kind = (p.kind === 'corp') ? 'corp' : 'home';
  var phone = String(p.phone || '');
  var digits = phone.replace(/[^0-9]/g, '');
  if (digits.length < 8 || digits.length > 12) {
    return out_({ ok: false, error: '연락처를 확인해 주세요.' });
  }

  var isTest = (p.test === true || p.test === 'true');
  var label = (kind === 'home') ? '가정용' : '기업·상업용';
  var subject = (isTest ? '[테스트] ' : '[문의] ') + label;
  if (p.types) subject += ' · ' + String(p.types).split(',')[0].trim();
  if (p.qty) subject += ' · ' + p.qty;
  if (p.area) subject += ' · ' + String(p.area).slice(0, 24);
  subject += ' · ' + phone;

  var L = [];
  L.push('바람이좋은집 홈페이지에서 새 문의가 접수되었습니다.');
  L.push('');
  L.push('■ 문의 구분: ' + ((kind === 'home') ? '가정용 에어컨 세척 문의' : '기업·상업용 및 대량 견적 문의'));
  if (kind === 'home') {
    L.push('■ 희망 기종: ' + (p.types || '-'));
    L.push('■ 총 대수: ' + (p.qty || '-'));
    L.push('■ 방문 지역: ' + (p.area || '-'));
    L.push('■ 희망 일정/메모: ' + (p.note || '-'));
  } else {
    L.push('■ 사업장 유형: ' + (p.biz || '-'));
    L.push('■ 설치 기종: ' + (p.types || '-'));
    L.push('■ 예상 대수: ' + (p.qty || '-'));
    L.push('■ 지역/상호: ' + (p.area || '-'));
    L.push('■ 필요 지원: ' + (p.opt || '-'));
    L.push('■ 추가 요청: ' + (p.note || '-'));
  }
  L.push('■ 연락처: ' + phone);
  L.push('');
  L.push('접수 시각: ' + Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss') + ' (KST)');
  L.push('접수 경로: ' + (p.page || 'breezehouse.kr'));

  MailApp.sendEmail({
    to: TO_EMAIL,
    subject: subject,
    body: L.join('\n')
  });

  return out_({ ok: true });
}

function parse_(e) {
  var p = {};
  if (e && e.parameter) {
    for (var k in e.parameter) { p[k] = e.parameter[k]; }
  }
  if (e && e.postData && e.postData.contents) {
    try {
      var j = JSON.parse(e.postData.contents);
      for (var key in j) { p[key] = j[key]; }
    } catch (ignore) {}
  }
  return p;
}

function out_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
