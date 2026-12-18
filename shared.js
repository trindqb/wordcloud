/**
 * Tiện ích dùng chung cho index.html và submit.html.
 * Không cần bước build, tương thích trực tiếp với GitHub Pages.
 */
(function (global) {
  'use strict';

  var DEFAULT_ROOM = 'default';
  var MAX_ROOM_LENGTH = 40;
  var MAX_WORD_LENGTH = 25;
  var HOST_EMAILS = ['manhcuong018@gmail.com'];

  /**
   * Danh sách từ khóa cần chặn ở phía client (dễ dàng mở rộng).
   * So khớp không phân biệt hoa/thường và hỗ trợ kiểm tra cả dạng bỏ dấu.
   */
  var PROFANITY_BLOCKLIST = [
    // Tiếng Anh phổ biến
    'fuck', 'shit', 'bitch', 'asshole', 'bastard', 'cunt', 'dick', 'pussy', 'slut', 'whore',
    // Tiếng Việt thô tục phổ biến
    'dm', 'dmm', 'đm', 'đmm', 'dit', 'địt', 'lon', 'lồn', 'cac', 'cặc', 'buoi', 'buồi',
    'vcl', 'vl', 'vkl', 'cc', 'cl', 'clm', 'cmm', 'dcm', 'đcm', 'ngu vcl', 'óc chó', 'oc cho'
  ];

  /**
   * Làm sạch mã phòng để hợp lệ làm key trong Firebase Realtime Database
   * (loại bỏ ký tự cấm ., #, $, [, ], / và khoảng trắng thừa).
   */
  function sanitizeRoomId(raw) {
    if (typeof raw !== 'string') return DEFAULT_ROOM;
    var cleaned = raw
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, MAX_ROOM_LENGTH);
    return cleaned || DEFAULT_ROOM;
  }

  /**
   * Đọc mã phòng từ query string `?room=...`, mặc định là `default`.
   */
  function getRoomFromQuery() {
    try {
      var params = new URLSearchParams(global.location.search);
      return sanitizeRoomId(params.get('room') || DEFAULT_ROOM);
    } catch (_) {
      return DEFAULT_ROOM;
    }
  }

  /**
   * Tạo URL tuyệt đối tới `submit.html?room=<room>`, bảo toàn subpath GitHub Pages
   * (ví dụ: https://user.github.io/repo/submit.html?room=lop-10a).
   */
  function buildSubmitUrl(roomId) {
    var safeRoom = sanitizeRoomId(roomId);
    var url = new URL('submit.html', global.location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('room', safeRoom);
    return url.toString();
  }

  /**
   * Chuẩn hóa văn bản nhập vào: NFC Unicode, trim, gộp khoảng trắng liên tiếp.
   */
  function cleanText(raw) {
    if (typeof raw !== 'string') return '';
    var normalized = typeof raw.normalize === 'function' ? raw.normalize('NFC') : raw;
    return normalized.trim().replace(/\s+/g, ' ');
  }

  /**
   * Tạo khóa chuẩn hóa chữ thường để gom nhóm từ khóa giống nhau.
   */
  function normalizeKey(raw) {
    return cleanText(raw).toLowerCase();
  }

  /**
   * Bỏ dấu tiếng Việt để hỗ trợ lọc từ nhạy cảm chặt chẽ hơn.
   */
  function stripVietnameseDiacritics(str) {
    if (typeof str !== 'string') return '';
    return str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D');
  }

  /**
   * Kiểm tra từ khóa có nằm trong danh sách chặn hay không.
   */
  function containsBlockedTerm(rawText, customBlocklist) {
    var list = Array.isArray(customBlocklist) ? customBlocklist : PROFANITY_BLOCKLIST;
    var cleaned = normalizeKey(rawText);
    if (!cleaned) return false;

    var stripped = stripVietnameseDiacritics(cleaned);
    var tokensCleaned = cleaned.split(/[^a-z0-9\u00C0-\u024F\u1E00-\u1EFF]+/).filter(Boolean);
    var tokensStripped = stripped.split(/[^a-z0-9]+/).filter(Boolean);

    for (var i = 0; i < list.length; i++) {
      var term = normalizeKey(list[i]);
      if (!term) continue;
      var termStripped = stripVietnameseDiacritics(term);

      if (term.indexOf(' ') !== -1) {
        // Cụm nhiều từ: kiểm tra bao hàm có ranh giới khoảng trắng
        var paddedClean = ' ' + cleaned + ' ';
        var paddedStrip = ' ' + stripped + ' ';
        if (paddedClean.indexOf(' ' + term + ' ') !== -1 || paddedStrip.indexOf(' ' + termStripped + ' ') !== -1) {
          return true;
        }
      } else {
        // Từ đơn: so khớp theo token để tránh chặn nhầm (false positive)
        if (tokensCleaned.indexOf(term) !== -1 || tokensStripped.indexOf(termStripped) !== -1) {
          return true;
        }
      }
    }
    return false;
  }

  /**
   * Kiểm tra xem FIREBASE_CONFIG đã được điền thông tin thật hay vẫn là placeholder.
   */
  function isFirebaseConfigured(config) {
    if (!config || typeof config !== 'object') return false;
    var dbUrl = typeof config.databaseURL === 'string' ? config.databaseURL.trim() : '';
    var apiKey = typeof config.apiKey === 'string' ? config.apiKey.trim() : '';
    if (!dbUrl || !apiKey) return false;
    if (dbUrl.indexOf('YOUR_PROJECT_ID') !== -1 || apiKey.indexOf('YOUR_API_KEY') !== -1) {
      return false;
    }
    return /^https:\/\/.+/.test(dbUrl);
  }

  /**
   * Khởi tạo Firebase Realtime Database & Auth an toàn trong try/catch.
   * Trả về { ok: boolean, db: Object|null, auth: Object|null, error: string|null, isPlaceholder: boolean }.
   */
  function initFirebaseDatabase() {
    var config = global.FIREBASE_CONFIG;
    if (!isFirebaseConfigured(config)) {
      return {
        ok: false,
        db: null,
        auth: null,
        isPlaceholder: true,
        error: 'Chưa cấu hình Firebase Realtime Database. Vui lòng cập nhật tệp firebase-config.js.'
      };
    }

    if (typeof global.firebase === 'undefined' || typeof global.firebase.initializeApp !== 'function') {
      return {
        ok: false,
        db: null,
        auth: null,
        isPlaceholder: false,
        error: 'Không thể tải Firebase SDK. Vui lòng kiểm tra kết nối mạng.'
      };
    }

    try {
      if (!global.firebase.apps || global.firebase.apps.length === 0) {
        global.firebase.initializeApp(config);
      }
      var db = global.firebase.database();
      var auth = typeof global.firebase.auth === 'function' ? global.firebase.auth() : null;
      return {
        ok: true,
        db: db,
        auth: auth,
        isPlaceholder: false,
        error: null
      };
    } catch (err) {
      return {
        ok: false,
        db: null,
        auth: null,
        isPlaceholder: false,
        error: 'Lỗi khởi tạo Firebase: ' + (err && err.message ? err.message : String(err))
      };
    }
  }

  /**
   * Đảm bảo người tham gia đã có phiên đăng nhập ẩn danh (Anonymous Auth)
   * để Firebase Rules có thể định danh `auth.uid` và giới hạn tần suất (rate-limit).
   */
  function ensureAnonymousAuth(auth) {
    if (!auth) {
      return Promise.reject(new Error('Không tìm thấy Firebase Auth SDK.'));
    }
    if (auth.currentUser) {
      return Promise.resolve(auth.currentUser);
    }
    return new Promise(function (resolve, reject) {
      var settled = false;
      var unsubscribe = auth.onAuthStateChanged(function (user) {
        if (settled) return;
        if (user) {
          settled = true;
          unsubscribe();
          resolve(user);
        } else {
          auth.signInAnonymously()
            .then(function (cred) {
              if (settled) return;
              settled = true;
              unsubscribe();
              resolve(cred.user);
            })
            .catch(function (err) {
              if (settled) return;
              settled = true;
              unsubscribe();
              reject(err);
            });
        }
      });
    });
  }

  /**
   * Kiểm tra tài khoản đang đăng nhập có thuộc danh sách Host được cấp quyền hay không.
   */
  function isAuthorizedHost(user) {
    if (!user || user.isAnonymous || !user.email) return false;
    var email = String(user.email).trim().toLowerCase();
    return HOST_EMAILS.indexOf(email) !== -1;
  }

  /**
   * Đăng nhập Host bằng tài khoản Google (popup).
   */
  function signInHostWithGoogle(auth) {
    if (!auth || !global.firebase || !global.firebase.auth || !global.firebase.auth.GoogleAuthProvider) {
      return Promise.reject(new Error('Không thể tải Google Auth Provider.'));
    }
    var provider = new global.firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    return auth.signInWithPopup(provider);
  }

  /**
   * Trích xuất chuỗi văn bản từ một bản ghi Firebase
   * (hỗ trợ cả object `{ text, createdAt }` và chuỗi thuần để tương thích ngược).
   */
  function extractEntryText(val) {
    if (typeof val === 'string') return cleanText(val);
    if (val && typeof val === 'object' && typeof val.text === 'string') {
      return cleanText(val.text);
    }
    return '';
  }

  global.WordCloudShared = {
    DEFAULT_ROOM: DEFAULT_ROOM,
    MAX_ROOM_LENGTH: MAX_ROOM_LENGTH,
    MAX_WORD_LENGTH: MAX_WORD_LENGTH,
    HOST_EMAILS: HOST_EMAILS,
    PROFANITY_BLOCKLIST: PROFANITY_BLOCKLIST,
    sanitizeRoomId: sanitizeRoomId,
    getRoomFromQuery: getRoomFromQuery,
    buildSubmitUrl: buildSubmitUrl,
    cleanText: cleanText,
    normalizeKey: normalizeKey,
    stripVietnameseDiacritics: stripVietnameseDiacritics,
    containsBlockedTerm: containsBlockedTerm,
    isFirebaseConfigured: isFirebaseConfigured,
    initFirebaseDatabase: initFirebaseDatabase,
    ensureAnonymousAuth: ensureAnonymousAuth,
    isAuthorizedHost: isAuthorizedHost,
    signInHostWithGoogle: signInHostWithGoogle,
    extractEntryText: extractEntryText
  };
})(window);
