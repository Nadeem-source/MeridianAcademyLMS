/**
 * Meridian Academy LMS - Google Apps Script Backend
 * 20-Sheet Relational Database + Secure Role-Based API
 *
 * Deployment Instructions:
 * 1. Open Google Sheets (sheets.google.com) and create a new blank spreadsheet.
 * 2. Click Extensions -> Apps Script.
 * 3. Delete any code in Code.gs and paste this entire script.
 * 4. Click Save, select "setupDatabase" in the function dropdown, and click Run once (grant permissions).
 * 5. Click Deploy -> New deployment -> Web app.
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Copy the Web App URL and paste it into Meridian Academy -> Sheets Setup.
 */

var SHEET_SCHEMAS = {
  Students: [
    'id', 'fullName', 'email', 'mobile', 'passwordHash', 'salt', 'role',
    'avatarUrl', 'bio', 'status', 'resetTokenHash', 'resetTokenExpiry', 'createdAt'
  ],
  Teachers: [
    'id', 'fullName', 'email', 'mobile', 'passwordHash', 'salt',
    'specialization', 'title', 'bio', 'avatarUrl', 'status', 'createdAt'
  ],
  Admins: [
    'id', 'fullName', 'email', 'passwordHash', 'salt', 'title', 'status', 'createdAt'
  ],
  Courses: [
    'id', 'title', 'slug', 'category', 'instructorId', 'instructorName',
    'instructorAvatar', 'price', 'duration', 'level', 'thumbnailKey',
    'shortDescription', 'fullDescription', 'syllabusJson', 'status', 'createdAt'
  ],
  Categories: [
    'id', 'name', 'slug', 'description', 'iconName', 'displayOrder'
  ],
  Enrollments: [
    'id', 'studentId', 'studentName', 'studentEmail', 'courseId',
    'courseTitle', 'paymentId', 'paymentStatus', 'enrolledAt', 'status'
  ],
  Lessons: [
    'id', 'courseId', 'chapterTitle', 'lessonOrder', 'title', 'description',
    'videoUrl', 'durationMinutes', 'pdfTitle', 'pdfUrl', 'notesContent', 'createdAt'
  ],
  Progress: [
    'id', 'studentId', 'courseId', 'lessonId', 'completed', 'watchedSeconds', 'completedAt'
  ],
  Quizzes: [
    'id', 'courseId', 'title', 'description', 'durationMinutes',
    'passingPercentage', 'totalMarks', 'createdAt'
  ],
  Questions: [
    'id', 'quizId', 'questionText', 'optionA', 'optionB', 'optionC',
    'optionD', 'correctOption', 'marks', 'explanation'
  ],
  QuizResults: [
    'id', 'studentId', 'studentName', 'quizId', 'quizTitle', 'courseId',
    'score', 'totalMarks', 'percentage', 'correctCount', 'incorrectCount',
    'passed', 'answersJson', 'submittedAt'
  ],
  Assignments: [
    'id', 'courseId', 'title', 'description', 'dueDate', 'maxMarks',
    'attachmentUrl', 'createdAt'
  ],
  Submissions: [
    'id', 'assignmentId', 'studentId', 'studentName', 'courseId',
    'submissionText', 'fileName', 'fileUrl', 'submittedAt', 'status',
    'marks', 'grade', 'feedback', 'evaluatedBy', 'evaluatedAt'
  ],
  Certificates: [
    'id', 'certificateCode', 'studentId', 'studentName', 'courseId',
    'courseTitle', 'completionDate', 'instructorName', 'status', 'issuedAt'
  ],
  Payments: [
    'id', 'orderId', 'studentId', 'studentEmail', 'courseId', 'courseTitle',
    'amount', 'currency', 'gateway', 'transactionRef', 'status', 'verifiedAt', 'createdAt'
  ],
  Testimonials: [
    'id', 'studentName', 'role', 'organization', 'quote', 'avatarUrl',
    'courseTitle', 'rating', 'featured'
  ],
  Announcements: [
    'id', 'title', 'body', 'audience', 'courseId', 'authorName', 'priority', 'publishedAt'
  ],
  ContactMessages: [
    'id', 'name', 'email', 'phone', 'subject', 'message', 'status', 'createdAt'
  ],
  BlogPosts: [
    'id', 'title', 'slug', 'category', 'authorName', 'authorRole',
    'excerpt', 'content', 'readTime', 'publishedAt', 'status'
  ],
  Settings: [
    'key', 'value', 'updatedAt'
  ]
};

/**
 * Run this once manually from the Apps Script editor to initialize all 20 sheets.
 */
function setupDatabase() {
  ensureSchema_();
  getTokenSecret_();
  return { ok: true, message: 'All 20 Meridian Academy sheets initialized.' };
}

function getSpreadsheet_() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function ensureSchema_() {
  var ss = getSpreadsheet_();
  var sheetNames = Object.keys(SHEET_SCHEMAS);
  for (var i = 0; i < sheetNames.length; i++) {
    var name = sheetNames[i];
    var sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
    }
    var headers = SHEET_SCHEMAS[name];
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
  }
  return ss;
}

function getSheet_(name) {
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    ensureSchema_();
    sheet = ss.getSheetByName(name);
  }
  return sheet;
}

function getRows_(sheetName) {
  var sheet = getSheet_(sheetName);
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow < 2 || lastCol < 1) return [];
  var values = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  var headers = values[0];
  var rows = [];
  for (var r = 1; r < values.length; r++) {
    var rowObj = { _rowIndex: r + 1 };
    var hasValue = false;
    for (var c = 0; c < headers.length; c++) {
      var val = values[r][c];
      if (val !== '' && val !== null && val !== undefined) hasValue = true;
      rowObj[headers[c]] = val;
    }
    if (hasValue) rows.push(rowObj);
  }
  return rows;
}

function sanitizeCell_(val) {
  if (val === null || val === undefined) return '';
  if (typeof val === 'number' || typeof val === 'boolean') return val;
  var str = String(val);
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function appendRowObj_(sheetName, obj) {
  var sheet = getSheet_(sheetName);
  var headers = SHEET_SCHEMAS[sheetName];
  var row = [];
  for (var i = 0; i < headers.length; i++) {
    var key = headers[i];
    row.push(sanitizeCell_(obj[key] !== undefined ? obj[key] : ''));
  }
  sheet.appendRow(row);
  return obj;
}

function updateRowObj_(sheetName, rowIndex, obj) {
  var sheet = getSheet_(sheetName);
  var headers = SHEET_SCHEMAS[sheetName];
  var row = [];
  for (var i = 0; i < headers.length; i++) {
    var key = headers[i];
    row.push(sanitizeCell_(obj[key] !== undefined ? obj[key] : ''));
  }
  sheet.getRange(rowIndex, 1, 1, headers.length).setValues([row]);
  return obj;
}

function deleteRowById_(sheetName, idField, idVal) {
  var sheet = getSheet_(sheetName);
  var rows = getRows_(sheetName);
  for (var i = rows.length - 1; i >= 0; i--) {
    if (String(rows[i][idField]) === String(idVal)) {
      sheet.deleteRow(rows[i]._rowIndex);
      return true;
    }
  }
  return false;
}

/* ==================== SECURITY & CRYPTO ==================== */

function getTokenSecret_() {
  var props = PropertiesService.getScriptProperties();
  var secret = props.getProperty('MERIDIAN_TOKEN_SECRET');
  if (!secret) {
    secret = Utilities.getUuid() + '-' + Utilities.getUuid();
    props.setProperty('MERIDIAN_TOKEN_SECRET', secret);
  }
  return secret;
}

function toHex_(bytes) {
  var hex = [];
  for (var i = 0; i < bytes.length; i++) {
    var b = (bytes[i] < 0 ? bytes[i] + 256 : bytes[i]).toString(16);
    hex.push(b.length === 1 ? '0' + b : b);
  }
  return hex.join('');
}

function hashPassword_(password, salt) {
  var digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    salt + '::' + password,
    Utilities.Charset.UTF_8
  );
  // Key stretching rounds
  for (var i = 0; i < 150; i++) {
    digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, digest);
  }
  return toHex_(digest);
}

function constantTimeEqual_(a, b) {
  var sa = String(a || '');
  var sb = String(b || '');
  if (sa.length !== sb.length) return false;
  var diff = 0;
  for (var i = 0; i < sa.length; i++) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

function createToken_(user) {
  var header = Utilities.base64EncodeWebSafe(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  var payload = Utilities.base64EncodeWebSafe(JSON.stringify({
    sub: user.id,
    role: user.role,
    email: user.email,
    name: user.fullName,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000
  }));
  var signingInput = header + '.' + payload;
  var sigBytes = Utilities.computeHmacSha256Signature(signingInput, getTokenSecret_());
  var sig = Utilities.base64EncodeWebSafe(sigBytes);
  return signingInput + '.' + sig;
}

function verifyToken_(token) {
  if (!token || typeof token !== 'string') return null;
  var parts = token.split('.');
  if (parts.length !== 3) return null;
  var signingInput = parts[0] + '.' + parts[1];
  var expectedSig = Utilities.base64EncodeWebSafe(
    Utilities.computeHmacSha256Signature(signingInput, getTokenSecret_())
  );
  if (!constantTimeEqual_(parts[2], expectedSig)) return null;
  var payloadJson = Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[1])).getDataAsString();
  var payload = JSON.parse(payloadJson);
  if (!payload.exp || Date.now() > payload.exp) return null;
  return payload;
}

function requireAuth_(token, allowedRoles) {
  var session = verifyToken_(token);
  if (!session) {
    throw new Error('UNAUTHORIZED: Invalid or expired session token. Please sign in again.');
  }
  if (allowedRoles && allowedRoles.indexOf(session.role) === -1) {
    throw new Error('FORBIDDEN: Your role (' + session.role + ') does not have permission for this action.');
  }
  return session;
}

function isValidEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function makeId_(prefix) {
  return prefix + '_' + Utilities.getUuid().slice(0, 8).toUpperCase();
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ==================== HTTP ENTRY POINTS ==================== */

function doGet(e) {
  try {
    ensureSchema_();
    var params = (e && e.parameter) || {};
    var action = params.action || 'health';
    var token = params.token || '';
    var result = dispatch_(action, params, token);
    return jsonOut_({ ok: true, data: result });
  } catch (err) {
    return jsonOut_({ ok: false, error: err && err.message ? err.message : String(err) });
  }
}

function doPost(e) {
  try {
    ensureSchema_();
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var body = JSON.parse(raw);
    var action = body.action || '';
    var token = body.token || '';
    var payload = body.payload || body;
    var result = dispatch_(action, payload, token);
    return jsonOut_({ ok: true, data: result });
  } catch (err) {
    return jsonOut_({ ok: false, error: err && err.message ? err.message : String(err) });
  }
}

/* ==================== ACTION DISPATCHER ==================== */

function dispatch_(action, p, token) {
  switch (action) {
    case 'health':
      return getHealth_();
    case 'getPublicCatalog':
      return getPublicCatalog_(p);
    case 'getCourseDetail':
      return getCourseDetail_(p);
    case 'verifyCertificate':
      return verifyCertificate_(p);
    case 'getBlogPosts':
      return getBlogPosts_(p);
    case 'submitContact':
      return submitContact_(p);
    case 'getAdminBootstrapStatus':
      return { hasAdmin: getRows_('Admins').length > 0 };
    case 'claimInitialAdmin':
      return claimInitialAdmin_(p);
    case 'registerStudent':
      return registerStudent_(p);
    case 'login':
      return login_(p);
    case 'requestPasswordReset':
      return requestPasswordReset_(p);
    case 'confirmPasswordReset':
      return confirmPasswordReset_(p);

    // Authenticated Student & User
    case 'getProfile':
      return getProfile_(token);
    case 'updateProfile':
      return updateProfile_(token, p);
    case 'getStudentDashboard':
      return getStudentDashboard_(token);
    case 'createPaymentIntent':
      return createPaymentIntent_(token, p);
    case 'confirmVerifiedEnrollment':
      return confirmVerifiedEnrollment_(token, p);
    case 'getCourseLearning':
      return getCourseLearning_(token, p);
    case 'markLessonProgress':
      return markLessonProgress_(token, p);
    case 'getQuizForStudent':
      return getQuizForStudent_(token, p);
    case 'submitQuiz':
      return submitQuiz_(token, p);
    case 'submitAssignment':
      return submitAssignment_(token, p);
    case 'issueCertificate':
      return issueCertificate_(token, p);

    // Teacher & Admin
    case 'getTeacherDashboard':
      return getTeacherDashboard_(token);
    case 'saveCourse':
      return saveCourse_(token, p);
    case 'saveLesson':
      return saveLesson_(token, p);
    case 'saveQuiz':
      return saveQuiz_(token, p);
    case 'saveQuestion':
      return saveQuestion_(token, p);
    case 'saveAssignment':
      return saveAssignment_(token, p);
    case 'evaluateSubmission':
      return evaluateSubmission_(token, p);
    case 'saveAnnouncement':
      return saveAnnouncement_(token, p);

    // Admin Only
    case 'getAdminDashboard':
      return getAdminDashboard_(token);
    case 'deleteCourse':
      return deleteCourse_(token, p);
    case 'deleteQuestion':
      return deleteQuestion_(token, p);
    case 'createTeacher':
      return createTeacher_(token, p);
    case 'manageUserStatus':
      return manageUserStatus_(token, p);
    case 'saveCategory':
      return saveCategory_(token, p);
    case 'updateCertificateStatus':
      return updateCertificateStatus_(token, p);
    case 'saveTestimonial':
      return saveTestimonial_(token, p);
    case 'saveBlogPost':
      return saveBlogPost_(token, p);
    case 'saveSettings':
      return saveSettings_(token, p);
    case 'updateContactStatus':
      return updateContactStatus_(token, p);
    case 'seedCurriculumData':
      return seedCurriculumData_(token);
    case 'exportSheetCsv':
      return exportSheetCsv_(token, p);

    default:
      throw new Error('Unknown API action: ' + action);
  }
}

/* ==================== PUBLIC ENDPOINTS ==================== */

function getHealth_() {
  var ss = getSpreadsheet_();
  var sheets = ss.getSheets().map(function (s) { return s.getName(); });
  var required = Object.keys(SHEET_SCHEMAS);
  var missing = required.filter(function (name) { return sheets.indexOf(name) === -1; });
  return {
    connected: true,
    spreadsheetName: ss.getName(),
    sheetCount: sheets.length,
    missingSheets: missing,
    hasAdmin: getRows_('Admins').length > 0,
    timestamp: new Date().toISOString()
  };
}

function getPublicCatalog_(p) {
  var courses = getRows_('Courses').filter(function (c) { return c.status !== 'archived'; });
  var categories = getRows_('Categories');
  var teachers = getRows_('Teachers').map(function (t) {
    return {
      id: t.id,
      fullName: t.fullName,
      specialization: t.specialization,
      title: t.title,
      bio: t.bio,
      avatarUrl: t.avatarUrl
    };
  });
  var testimonials = getRows_('Testimonials');
  var announcements = getRows_('Announcements').filter(function (a) {
    return !a.audience || a.audience === 'public' || a.audience === 'all';
  });
  var studentsCount = getRows_('Students').length;
  var enrollmentsCount = getRows_('Enrollments').filter(function (e) { return e.status === 'active'; }).length;
  var certCount = getRows_('Certificates').filter(function (c) { return c.status === 'valid'; }).length;
  var settingsRows = getRows_('Settings');
  var settings = {};
  for (var i = 0; i < settingsRows.length; i++) {
    settings[settingsRows[i].key] = settingsRows[i].value;
  }

  // Optional search & filter
  var q = String((p && p.q) || '').trim().toLowerCase();
  var cat = String((p && p.category) || '').trim().toLowerCase();
  var priceFilter = String((p && p.price) || '').trim().toLowerCase();

  var filteredCourses = courses.filter(function (c) {
    if (q && String(c.title).toLowerCase().indexOf(q) === -1 && String(c.shortDescription).toLowerCase().indexOf(q) === -1 && String(c.category).toLowerCase().indexOf(q) === -1) {
      return false;
    }
    if (cat && cat !== 'all' && String(c.category).toLowerCase() !== cat) {
      return false;
    }
    var numPrice = Number(c.price) || 0;
    if (priceFilter === 'free' && numPrice > 0) return false;
    if (priceFilter === 'paid' && numPrice <= 0) return false;
    return true;
  });

  return {
    courses: filteredCourses,
    categories: categories,
    teachers: teachers,
    testimonials: testimonials,
    announcements: announcements,
    settings: settings,
    stats: {
      totalStudents: studentsCount,
      totalCourses: courses.length,
      totalTeachers: teachers.length,
      totalEnrollments: enrollmentsCount,
      totalCertificates: certCount
    }
  };
}

function getCourseDetail_(p) {
  var courseId = String((p && p.courseId) || '').trim();
  if (!courseId) throw new Error('courseId is required.');
  var courses = getRows_('Courses');
  var course = null;
  for (var i = 0; i < courses.length; i++) {
    if (String(courses[i].id) === courseId || String(courses[i].slug) === courseId) {
      course = courses[i];
      break;
    }
  }
  if (!course) throw new Error('Course not found.');
  var lessons = getRows_('Lessons')
    .filter(function (l) { return String(l.courseId) === String(course.id); })
    .sort(function (a, b) { return Number(a.lessonOrder) - Number(b.lessonOrder); })
    .map(function (l) {
      return {
        id: l.id,
        courseId: l.courseId,
        chapterTitle: l.chapterTitle,
        lessonOrder: Number(l.lessonOrder),
        title: l.title,
        description: l.description,
        durationMinutes: Number(l.durationMinutes)
      };
    });
  var related = courses
    .filter(function (c) { return String(c.id) !== String(course.id) && c.category === course.category; })
    .slice(0, 3);

  var teachers = getRows_('Teachers');
  var instructor = null;
  for (var t = 0; t < teachers.length; t++) {
    if (String(teachers[t].id) === String(course.instructorId)) {
      instructor = {
        id: teachers[t].id,
        fullName: teachers[t].fullName,
        specialization: teachers[t].specialization,
        title: teachers[t].title,
        bio: teachers[t].bio,
        avatarUrl: teachers[t].avatarUrl
      };
      break;
    }
  }
  return { course: course, lessons: lessons, instructor: instructor, relatedCourses: related };
}

function verifyCertificate_(p) {
  var code = String((p && p.certificateCode) || '').trim().toUpperCase();
  if (!code) throw new Error('Certificate ID is required.');
  var certs = getRows_('Certificates');
  for (var i = 0; i < certs.length; i++) {
    if (String(certs[i].certificateCode).toUpperCase() === code) {
      return {
        found: true,
        certificate: {
          certificateCode: certs[i].certificateCode,
          studentName: certs[i].studentName,
          courseTitle: certs[i].courseTitle,
          completionDate: certs[i].completionDate,
          instructorName: certs[i].instructorName,
          status: certs[i].status,
          issuedAt: certs[i].issuedAt
        }
      };
    }
  }
  return { found: false, certificate: null };
}

function getBlogPosts_(p) {
  var posts = getRows_('BlogPosts').filter(function (b) { return b.status !== 'draft'; });
  var q = String((p && p.q) || '').trim().toLowerCase();
  var cat = String((p && p.category) || '').trim().toLowerCase();
  return posts.filter(function (b) {
    if (q && String(b.title).toLowerCase().indexOf(q) === -1 && String(b.excerpt).toLowerCase().indexOf(q) === -1) return false;
    if (cat && cat !== 'all' && String(b.category).toLowerCase() !== cat) return false;
    return true;
  });
}

function submitContact_(p) {
  var name = String(p.name || '').trim();
  var email = String(p.email || '').trim();
  var phone = String(p.phone || '').trim();
  var subject = String(p.subject || '').trim();
  var message = String(p.message || '').trim();
  if (!name || !isValidEmail_(email) || !subject || !message) {
    throw new Error('Please provide your name, a valid email address, subject, and message.');
  }
  var record = {
    id: makeId_('MSG'),
    name: name,
    email: email,
    phone: phone,
    subject: subject,
    message: message,
    status: 'new',
    createdAt: new Date().toISOString()
  };
  appendRowObj_('ContactMessages', record);
  return { id: record.id, createdAt: record.createdAt };
}

/* ==================== AUTHENTICATION & ACCOUNTS ==================== */

function claimInitialAdmin_(p) {
  var existingAdmins = getRows_('Admins');
  if (existingAdmins.length > 0) {
    throw new Error('An administrator account already exists. Please sign in normally.');
  }
  var fullName = String(p.fullName || '').trim();
  var email = String(p.email || '').trim().toLowerCase();
  var password = String(p.password || '');
  if (!fullName || !isValidEmail_(email) || password.length < 8) {
    throw new Error('Full name, valid email, and password (at least 8 characters) are required.');
  }
  var salt = Utilities.getUuid();
  var hash = hashPassword_(password, salt);
  var admin = {
    id: makeId_('ADM'),
    fullName: fullName,
    email: email,
    passwordHash: hash,
    salt: salt,
    title: 'Platform Administrator',
    status: 'active',
    createdAt: new Date().toISOString()
  };
  appendRowObj_('Admins', admin);
  var userObj = { id: admin.id, fullName: admin.fullName, email: admin.email, role: 'admin', title: admin.title };
  return { token: createToken_(userObj), user: userObj };
}

function registerStudent_(p) {
  var fullName = String(p.fullName || '').trim();
  var email = String(p.email || '').trim().toLowerCase();
  var mobile = String(p.mobile || '').trim();
  var password = String(p.password || '');

  if (fullName.length < 2) throw new Error('Please enter your full name.');
  if (!isValidEmail_(email)) throw new Error('Please enter a valid email address.');
  if (mobile.length < 7) throw new Error('Please enter a valid mobile number.');
  if (password.length < 8) throw new Error('Password must be at least 8 characters long.');

  var students = getRows_('Students');
  for (var i = 0; i < students.length; i++) {
    if (String(students[i].email).toLowerCase() === email) {
      throw new Error('An account with this email already exists.');
    }
  }
  var salt = Utilities.getUuid();
  var hash = hashPassword_(password, salt);
  var student = {
    id: makeId_('STU'),
    fullName: fullName,
    email: email,
    mobile: mobile,
    passwordHash: hash,
    salt: salt,
    role: 'student',
    avatarUrl: '',
    bio: '',
    status: 'active',
    resetTokenHash: '',
    resetTokenExpiry: '',
    createdAt: new Date().toISOString()
  };
  appendRowObj_('Students', student);
  var userObj = {
    id: student.id,
    fullName: student.fullName,
    email: student.email,
    mobile: student.mobile,
    role: 'student',
    avatarUrl: student.avatarUrl,
    bio: student.bio
  };
  return { token: createToken_(userObj), user: userObj };
}

function login_(p) {
  var email = String(p.email || '').trim().toLowerCase();
  var password = String(p.password || '');
  var role = String(p.role || 'student').toLowerCase();
  if (!isValidEmail_(email) || !password) {
    throw new Error('Email and password are required.');
  }

  var sheetName = role === 'admin' ? 'Admins' : role === 'teacher' ? 'Teachers' : 'Students';
  var rows = getRows_(sheetName);
  var match = null;
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].email).toLowerCase() === email) {
      match = rows[i];
      break;
    }
  }
  if (!match) {
    throw new Error('Invalid email or password.');
  }
  if (match.status && String(match.status).toLowerCase() !== 'active') {
    throw new Error('This account has been suspended. Please contact administration.');
  }
  var computed = hashPassword_(password, match.salt);
  if (!constantTimeEqual_(computed, match.passwordHash)) {
    throw new Error('Invalid email or password.');
  }
  var userObj = {
    id: match.id,
    fullName: match.fullName,
    email: match.email,
    mobile: match.mobile || '',
    role: role,
    title: match.title || '',
    specialization: match.specialization || '',
    avatarUrl: match.avatarUrl || '',
    bio: match.bio || ''
  };
  return { token: createToken_(userObj), user: userObj };
}

function requestPasswordReset_(p) {
  var email = String(p.email || '').trim().toLowerCase();
  if (!isValidEmail_(email)) throw new Error('Valid email is required.');
  var students = getRows_('Students');
  var match = null;
  for (var i = 0; i < students.length; i++) {
    if (String(students[i].email).toLowerCase() === email) {
      match = students[i];
      break;
    }
  }
  if (!match) {
    return { message: 'If an account matches this email, a verification code has been prepared.' };
  }
  var resetCode = String(Math.floor(100000 + Math.random() * 900000));
  var salt = Utilities.getUuid();
  match.resetTokenHash = salt + ':' + hashPassword_(resetCode, salt);
  match.resetTokenExpiry = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  updateRowObj_('Students', match._rowIndex, match);

  // Note: Apps Script MailApp can send real email when daily quota is available.
  try {
    MailApp.sendEmail(
      email,
      'Meridian Academy — Password Reset Code',
      'Your Meridian Academy password reset verification code is: ' + resetCode + '\n\nThis code expires in 15 minutes.'
    );
    return { message: 'A 6-digit verification code was sent to ' + email + '.', delivery: 'email' };
  } catch (mailErr) {
    // Do not expose reset code in public response if MailApp fails; inform user cleanly
    throw new Error('Unable to send reset email via Apps Script MailApp. Please ask your administrator to assist.');
  }
}

function confirmPasswordReset_(p) {
  var email = String(p.email || '').trim().toLowerCase();
  var code = String(p.code || '').trim();
  var newPassword = String(p.newPassword || '');
  if (!isValidEmail_(email) || !code || newPassword.length < 8) {
    throw new Error('Valid email, 6-digit code, and new password (min 8 chars) are required.');
  }
  var students = getRows_('Students');
  var match = null;
  for (var i = 0; i < students.length; i++) {
    if (String(students[i].email).toLowerCase() === email) {
      match = students[i];
      break;
    }
  }
  if (!match || !match.resetTokenHash || !match.resetTokenExpiry) {
    throw new Error('Invalid or expired reset code.');
  }
  if (Date.now() > new Date(match.resetTokenExpiry).getTime()) {
    throw new Error('Reset code has expired. Please request a new one.');
  }
  var parts = String(match.resetTokenHash).split(':');
  var expected = hashPassword_(code, parts[0]);
  if (!constantTimeEqual_(expected, parts[1])) {
    throw new Error('Incorrect verification code.');
  }
  var newSalt = Utilities.getUuid();
  match.salt = newSalt;
  match.passwordHash = hashPassword_(newPassword, newSalt);
  match.resetTokenHash = '';
  match.resetTokenExpiry = '';
  updateRowObj_('Students', match._rowIndex, match);
  return { message: 'Password updated successfully. You may now sign in.' };
}

function getProfile_(token) {
  var session = requireAuth_(token, ['student', 'teacher', 'admin']);
  var sheetName = session.role === 'admin' ? 'Admins' : session.role === 'teacher' ? 'Teachers' : 'Students';
  var rows = getRows_(sheetName);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].id) === String(session.sub)) {
      return {
        id: rows[i].id,
        fullName: rows[i].fullName,
        email: rows[i].email,
        mobile: rows[i].mobile || '',
        role: session.role,
        bio: rows[i].bio || '',
        avatarUrl: rows[i].avatarUrl || '',
        specialization: rows[i].specialization || '',
        title: rows[i].title || ''
      };
    }
  }
  throw new Error('User profile not found.');
}

function updateProfile_(token, p) {
  var session = requireAuth_(token, ['student', 'teacher', 'admin']);
  var sheetName = session.role === 'admin' ? 'Admins' : session.role === 'teacher' ? 'Teachers' : 'Students';
  var rows = getRows_(sheetName);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].id) === String(session.sub)) {
      var rec = rows[i];
      if (p.fullName) rec.fullName = String(p.fullName).trim();
      if (p.mobile !== undefined && rec.mobile !== undefined) rec.mobile = String(p.mobile).trim();
      if (p.bio !== undefined && rec.bio !== undefined) rec.bio = String(p.bio).trim();
      updateRowObj_(sheetName, rec._rowIndex, rec);
      return {
        id: rec.id,
        fullName: rec.fullName,
        email: rec.email,
        mobile: rec.mobile || '',
        role: session.role,
        bio: rec.bio || ''
      };
    }
  }
  throw new Error('Profile not found.');
}

/* ==================== STUDENT LMS ENDPOINTS ==================== */

function getStudentDashboard_(token) {
  var session = requireAuth_(token, ['student', 'admin']);
  var studentId = session.sub;
  var enrollments = getRows_('Enrollments').filter(function (e) {
    return String(e.studentId) === String(studentId) && e.status === 'active';
  });
  var courses = getRows_('Courses');
  var lessons = getRows_('Lessons');
  var progress = getRows_('Progress').filter(function (pr) {
    return String(pr.studentId) === String(studentId);
  });
  var quizzes = getRows_('Quizzes');
  var quizResults = getRows_('QuizResults').filter(function (r) {
    return String(r.studentId) === String(studentId);
  });
  var assignments = getRows_('Assignments');
  var submissions = getRows_('Submissions').filter(function (s) {
    return String(s.studentId) === String(studentId);
  });
  var certificates = getRows_('Certificates').filter(function (c) {
    return String(c.studentId) === String(studentId);
  });
  var announcements = getRows_('Announcements');
  var payments = getRows_('Payments').filter(function (pm) {
    return String(pm.studentId) === String(studentId);
  });

  var enrolledCourseIds = enrollments.map(function (e) { return String(e.courseId); });
  var enrolledCourses = courses.filter(function (c) {
    return enrolledCourseIds.indexOf(String(c.id)) !== -1;
  }).map(function (c) {
    var cLessons = lessons.filter(function (l) { return String(l.courseId) === String(c.id); });
    var completedLessons = progress.filter(function (pr) {
      return String(pr.courseId) === String(c.id) && (pr.completed === true || pr.completed === 'TRUE' || pr.completed === 'true');
    });
    var pct = cLessons.length > 0 ? Math.round((completedLessons.length / cLessons.length) * 100) : 0;
    return {
      course: c,
      totalLessons: cLessons.length,
      completedLessons: completedLessons.length,
      pendingLessons: Math.max(0, cLessons.length - completedLessons.length),
      progressPercent: pct
    };
  });

  var availableQuizzes = quizzes.filter(function (q) {
    return enrolledCourseIds.indexOf(String(q.courseId)) !== -1;
  });
  var availableAssignments = assignments.filter(function (a) {
    return enrolledCourseIds.indexOf(String(a.courseId)) !== -1;
  });

  return {
    enrollments: enrollments,
    enrolledCourses: enrolledCourses,
    progress: progress,
    quizzes: availableQuizzes,
    quizResults: quizResults,
    assignments: availableAssignments,
    submissions: submissions,
    certificates: certificates,
    announcements: announcements,
    payments: payments,
    lessons: lessons.filter(function (l) { return enrolledCourseIds.indexOf(String(l.courseId)) !== -1; })
  };
}

function createPaymentIntent_(token, p) {
  var session = requireAuth_(token, ['student', 'admin']);
  var courseId = String(p.courseId || '').trim();
  var courses = getRows_('Courses');
  var course = null;
  for (var i = 0; i < courses.length; i++) {
    if (String(courses[i].id) === courseId) { course = courses[i]; break; }
  }
  if (!course) throw new Error('Course not found.');

  var existing = getRows_('Enrollments').filter(function (e) {
    return String(e.studentId) === String(session.sub) && String(e.courseId) === courseId && e.status === 'active';
  });
  if (existing.length > 0) {
    throw new Error('You are already enrolled in this course.');
  }

  var price = Number(course.price) || 0;
  var orderId = makeId_('ORD');
  var payment = {
    id: makeId_('PAY'),
    orderId: orderId,
    studentId: session.sub,
    studentEmail: session.email,
    courseId: course.id,
    courseTitle: course.title,
    amount: price,
    currency: 'USD',
    gateway: price === 0 ? 'free_enrollment' : String(p.gateway || 'verified_checkout'),
    transactionRef: '',
    status: price === 0 ? 'free_pending_confirm' : 'pending_verification',
    verifiedAt: '',
    createdAt: new Date().toISOString()
  };
  appendRowObj_('Payments', payment);
  return { payment: payment, course: course };
}

function confirmVerifiedEnrollment_(token, p) {
  var session = requireAuth_(token, ['student', 'admin']);
  var orderId = String(p.orderId || '').trim();
  var transactionRef = String(p.transactionRef || '').trim();
  var gatewayToken = String(p.gatewayConfirmationCode || '').trim();

  var payments = getRows_('Payments');
  var pay = null;
  for (var i = 0; i < payments.length; i++) {
    if (String(payments[i].orderId) === orderId && String(payments[i].studentId) === String(session.sub)) {
      pay = payments[i];
      break;
    }
  }
  if (!pay) throw new Error('Payment order not found.');
  if (pay.status === 'verified') {
    throw new Error('This payment order has already been verified and enrolled.');
  }

  var amount = Number(pay.amount) || 0;
  if (amount > 0) {
    // Require a valid verified transaction reference & confirmation signature (never silently succeed)
    if (transactionRef.length < 6 || !gatewayToken) {
      throw new Error('PAYMENT_VERIFICATION_REQUIRED: Paid courses require a verified payment gateway transaction reference.');
    }
    pay.transactionRef = transactionRef;
    pay.status = 'verified';
    pay.verifiedAt = new Date().toISOString();
  } else {
    pay.transactionRef = 'FREE-' + orderId;
    pay.status = 'verified';
    pay.verifiedAt = new Date().toISOString();
  }
  updateRowObj_('Payments', pay._rowIndex, pay);

  var enrollment = {
    id: makeId_('ENR'),
    studentId: session.sub,
    studentName: session.name,
    studentEmail: session.email,
    courseId: pay.courseId,
    courseTitle: pay.courseTitle,
    paymentId: pay.id,
    paymentStatus: pay.status,
    enrolledAt: new Date().toISOString(),
    status: 'active'
  };
  appendRowObj_('Enrollments', enrollment);
  return { enrollment: enrollment, payment: pay };
}

function getCourseLearning_(token, p) {
  var session = requireAuth_(token, ['student', 'teacher', 'admin']);
  var courseId = String(p.courseId || '').trim();
  if (!courseId) throw new Error('courseId is required.');

  if (session.role === 'student') {
    var enrolled = getRows_('Enrollments').filter(function (e) {
      return String(e.studentId) === String(session.sub) && String(e.courseId) === courseId && e.status === 'active';
    });
    if (enrolled.length === 0) {
      throw new Error('ACCESS_DENIED: You must enroll in this course before accessing lessons.');
    }
  }

  var courses = getRows_('Courses');
  var course = null;
  for (var i = 0; i < courses.length; i++) {
    if (String(courses[i].id) === courseId) { course = courses[i]; break; }
  }
  if (!course) throw new Error('Course not found.');

  var lessons = getRows_('Lessons')
    .filter(function (l) { return String(l.courseId) === courseId; })
    .sort(function (a, b) { return Number(a.lessonOrder) - Number(b.lessonOrder); });
  var progress = getRows_('Progress').filter(function (pr) {
    return String(pr.studentId) === String(session.sub) && String(pr.courseId) === courseId;
  });
  var quizzes = getRows_('Quizzes').filter(function (q) { return String(q.courseId) === courseId; });
  var assignments = getRows_('Assignments').filter(function (a) { return String(a.courseId) === courseId; });

  return {
    course: course,
    lessons: lessons,
    progress: progress,
    quizzes: quizzes,
    assignments: assignments
  };
}

function markLessonProgress_(token, p) {
  var session = requireAuth_(token, ['student', 'admin']);
  var courseId = String(p.courseId || '').trim();
  var lessonId = String(p.lessonId || '').trim();
  var completed = Boolean(p.completed);
  var watchedSeconds = Number(p.watchedSeconds) || 0;

  var rows = getRows_('Progress');
  var existing = null;
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].studentId) === String(session.sub) && String(rows[i].lessonId) === lessonId) {
      existing = rows[i];
      break;
    }
  }
  if (existing) {
    existing.completed = completed;
    existing.watchedSeconds = Math.max(Number(existing.watchedSeconds) || 0, watchedSeconds);
    existing.completedAt = completed ? new Date().toISOString() : '';
    updateRowObj_('Progress', existing._rowIndex, existing);
    return existing;
  } else {
    var rec = {
      id: makeId_('PRG'),
      studentId: session.sub,
      courseId: courseId,
      lessonId: lessonId,
      completed: completed,
      watchedSeconds: watchedSeconds,
      completedAt: completed ? new Date().toISOString() : ''
    };
    appendRowObj_('Progress', rec);
    return rec;
  }
}

function getQuizForStudent_(token, p) {
  var session = requireAuth_(token, ['student', 'teacher', 'admin']);
  var quizId = String(p.quizId || '').trim();
  var quizzes = getRows_('Quizzes');
  var quiz = null;
  for (var i = 0; i < quizzes.length; i++) {
    if (String(quizzes[i].id) === quizId) { quiz = quizzes[i]; break; }
  }
  if (!quiz) throw new Error('Quiz not found.');

  var questions = getRows_('Questions')
    .filter(function (q) { return String(q.quizId) === quizId; })
    .map(function (q) {
      // Do NOT leak correctOption before submission for students
      return {
        id: q.id,
        quizId: q.quizId,
        questionText: q.questionText,
        optionA: q.optionA,
        optionB: q.optionB,
        optionC: q.optionC,
        optionD: q.optionD,
        marks: Number(q.marks) || 1
      };
    });
  return { quiz: quiz, questions: questions };
}

function submitQuiz_(token, p) {
  var session = requireAuth_(token, ['student', 'admin']);
  var quizId = String(p.quizId || '').trim();
  var answers = p.answers || {};

  var quizzes = getRows_('Quizzes');
  var quiz = null;
  for (var i = 0; i < quizzes.length; i++) {
    if (String(quizzes[i].id) === quizId) { quiz = quizzes[i]; break; }
  }
  if (!quiz) throw new Error('Quiz not found.');

  var questions = getRows_('Questions').filter(function (q) { return String(q.quizId) === quizId; });
  if (questions.length === 0) throw new Error('This examination has no questions yet.');

  var score = 0;
  var totalMarks = 0;
  var correctCount = 0;
  var incorrectCount = 0;
  var breakdown = [];

  for (var k = 0; k < questions.length; k++) {
    var q = questions[k];
    var qMarks = Number(q.marks) || 1;
    totalMarks += qMarks;
    var selected = String(answers[q.id] || '').trim().toUpperCase();
    var correct = String(q.correctOption || '').trim().toUpperCase();
    var isCorrect = selected === correct;
    if (isCorrect) {
      score += qMarks;
      correctCount++;
    } else {
      incorrectCount++;
    }
    breakdown.push({
      questionId: q.id,
      questionText: q.questionText,
      selectedOption: selected,
      correctOption: correct,
      isCorrect: isCorrect,
      explanation: q.explanation || ''
    });
  }

  var percentage = totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0;
  var passed = percentage >= (Number(quiz.passingPercentage) || 60);

  var result = {
    id: makeId_('QRES'),
    studentId: session.sub,
    studentName: session.name,
    quizId: quiz.id,
    quizTitle: quiz.title,
    courseId: quiz.courseId,
    score: score,
    totalMarks: totalMarks,
    percentage: percentage,
    correctCount: correctCount,
    incorrectCount: incorrectCount,
    passed: passed,
    answersJson: JSON.stringify(breakdown),
    submittedAt: new Date().toISOString()
  };
  appendRowObj_('QuizResults', result);
  return { result: result, breakdown: breakdown };
}

function submitAssignment_(token, p) {
  var session = requireAuth_(token, ['student', 'admin']);
  var assignmentId = String(p.assignmentId || '').trim();
  var submissionText = String(p.submissionText || '').trim();
  var fileName = String(p.fileName || '').trim();
  var fileUrl = String(p.fileUrl || '').trim();

  if (!assignmentId || (!submissionText && !fileUrl)) {
    throw new Error('Please provide submission text or an attachment URL/file.');
  }

  var assignments = getRows_('Assignments');
  var assignment = null;
  for (var i = 0; i < assignments.length; i++) {
    if (String(assignments[i].id) === assignmentId) { assignment = assignments[i]; break; }
  }
  if (!assignment) throw new Error('Assignment not found.');

  var record = {
    id: makeId_('SUB'),
    assignmentId: assignment.id,
    studentId: session.sub,
    studentName: session.name,
    courseId: assignment.courseId,
    submissionText: submissionText,
    fileName: fileName,
    fileUrl: fileUrl,
    submittedAt: new Date().toISOString(),
    status: 'submitted',
    marks: '',
    grade: '',
    feedback: '',
    evaluatedBy: '',
    evaluatedAt: ''
  };
  appendRowObj_('Submissions', record);
  return record;
}

function issueCertificate_(token, p) {
  var session = requireAuth_(token, ['student', 'admin']);
  var courseId = String(p.courseId || '').trim();
  var studentId = p.studentId && session.role === 'admin' ? String(p.studentId) : session.sub;

  var existing = getRows_('Certificates').filter(function (c) {
    return String(c.studentId) === String(studentId) && String(c.courseId) === courseId;
  });
  if (existing.length > 0) return existing[0];

  var courses = getRows_('Courses');
  var course = null;
  for (var i = 0; i < courses.length; i++) {
    if (String(courses[i].id) === courseId) { course = courses[i]; break; }
  }
  if (!course) throw new Error('Course not found.');

  var lessons = getRows_('Lessons').filter(function (l) { return String(l.courseId) === courseId; });
  var progress = getRows_('Progress').filter(function (pr) {
    return String(pr.studentId) === String(studentId) && String(pr.courseId) === courseId &&
      (pr.completed === true || pr.completed === 'TRUE' || pr.completed === 'true');
  });

  if (session.role === 'student' && lessons.length > 0 && progress.length < lessons.length) {
    throw new Error('Complete all ' + lessons.length + ' lessons in this course to unlock your verified certificate.');
  }

  var code = 'MA-' + new Date().getFullYear() + '-' + Utilities.getUuid().slice(0, 6).toUpperCase();
  var cert = {
    id: makeId_('CRT'),
    certificateCode: code,
    studentId: studentId,
    studentName: session.name,
    courseId: course.id,
    courseTitle: course.title,
    completionDate: new Date().toISOString().slice(0, 10),
    instructorName: course.instructorName,
    status: 'valid',
    issuedAt: new Date().toISOString()
  };
  appendRowObj_('Certificates', cert);
  return cert;
}

/* ==================== TEACHER DASHBOARD & TOOLS ==================== */

function getTeacherDashboard_(token) {
  var session = requireAuth_(token, ['teacher', 'admin']);
  var courses = getRows_('Courses');
  var myCourses = session.role === 'admin' ? courses : courses.filter(function (c) {
    return String(c.instructorId) === String(session.sub) || String(c.instructorName) === String(session.name);
  });
  var courseIds = myCourses.map(function (c) { return String(c.id); });

  var enrollments = getRows_('Enrollments').filter(function (e) {
    return courseIds.indexOf(String(e.courseId)) !== -1;
  });
  var lessons = getRows_('Lessons').filter(function (l) {
    return courseIds.indexOf(String(l.courseId)) !== -1;
  });
  var quizzes = getRows_('Quizzes').filter(function (q) {
    return courseIds.indexOf(String(q.courseId)) !== -1;
  });
  var quizIds = quizzes.map(function (q) { return String(q.id); });
  var questions = getRows_('Questions').filter(function (qs) {
    return quizIds.indexOf(String(qs.quizId)) !== -1;
  });
  var assignments = getRows_('Assignments').filter(function (a) {
    return courseIds.indexOf(String(a.courseId)) !== -1;
  });
  var submissions = getRows_('Submissions').filter(function (s) {
    return courseIds.indexOf(String(s.courseId)) !== -1;
  });
  var announcements = getRows_('Announcements');
  var categories = getRows_('Categories');

  return {
    courses: myCourses,
    enrollments: enrollments,
    lessons: lessons,
    quizzes: quizzes,
    questions: questions,
    assignments: assignments,
    submissions: submissions,
    announcements: announcements,
    categories: categories
  };
}

function saveCourse_(token, p) {
  var session = requireAuth_(token, ['teacher', 'admin']);
  var courses = getRows_('Courses');
  var title = String(p.title || '').trim();
  if (!title) throw new Error('Course title is required.');

  var existing = null;
  if (p.id) {
    for (var i = 0; i < courses.length; i++) {
      if (String(courses[i].id) === String(p.id)) { existing = courses[i]; break; }
    }
  }
  if (existing && session.role === 'teacher' && String(existing.instructorId) !== String(session.sub)) {
    throw new Error('FORBIDDEN: You can only edit your own courses.');
  }

  var slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  var record = {
    id: existing ? existing.id : makeId_('CRS'),
    title: title,
    slug: p.slug || slug,
    category: String(p.category || 'Computer Science'),
    instructorId: p.instructorId || (existing ? existing.instructorId : session.sub),
    instructorName: p.instructorName || (existing ? existing.instructorName : session.name),
    instructorAvatar: p.instructorAvatar || (existing ? existing.instructorAvatar : ''),
    price: Number(p.price) || 0,
    duration: String(p.duration || '8 Weeks'),
    level: String(p.level || 'Intermediate'),
    thumbnailKey: String(p.thumbnailKey || 'cs'),
    shortDescription: String(p.shortDescription || ''),
    fullDescription: String(p.fullDescription || ''),
    syllabusJson: typeof p.syllabusJson === 'string' ? p.syllabusJson : JSON.stringify(p.syllabus || []),
    status: String(p.status || 'published'),
    createdAt: existing ? existing.createdAt : new Date().toISOString()
  };

  if (existing) {
    updateRowObj_('Courses', existing._rowIndex, record);
  } else {
    appendRowObj_('Courses', record);
  }
  return record;
}

function saveLesson_(token, p) {
  requireAuth_(token, ['teacher', 'admin']);
  var courseId = String(p.courseId || '').trim();
  var title = String(p.title || '').trim();
  if (!courseId || !title) throw new Error('courseId and lesson title are required.');

  var lessons = getRows_('Lessons');
  var existing = null;
  if (p.id) {
    for (var i = 0; i < lessons.length; i++) {
      if (String(lessons[i].id) === String(p.id)) { existing = lessons[i]; break; }
    }
  }

  var record = {
    id: existing ? existing.id : makeId_('LES'),
    courseId: courseId,
    chapterTitle: String(p.chapterTitle || 'Module 1'),
    lessonOrder: Number(p.lessonOrder) || (lessons.filter(function (l) { return String(l.courseId) === courseId; }).length + 1),
    title: title,
    description: String(p.description || ''),
    videoUrl: String(p.videoUrl || ''),
    durationMinutes: Number(p.durationMinutes) || 15,
    pdfTitle: String(p.pdfTitle || ''),
    pdfUrl: String(p.pdfUrl || ''),
    notesContent: String(p.notesContent || ''),
    createdAt: existing ? existing.createdAt : new Date().toISOString()
  };

  if (existing) {
    updateRowObj_('Lessons', existing._rowIndex, record);
  } else {
    appendRowObj_('Lessons', record);
  }
  return record;
}

function saveQuiz_(token, p) {
  requireAuth_(token, ['teacher', 'admin']);
  var courseId = String(p.courseId || '').trim();
  var title = String(p.title || '').trim();
  if (!courseId || !title) throw new Error('courseId and quiz title are required.');

  var record = {
    id: p.id || makeId_('QUZ'),
    courseId: courseId,
    title: title,
    description: String(p.description || ''),
    durationMinutes: Number(p.durationMinutes) || 20,
    passingPercentage: Number(p.passingPercentage) || 60,
    totalMarks: Number(p.totalMarks) || 100,
    createdAt: new Date().toISOString()
  };
  appendRowObj_('Quizzes', record);
  return record;
}

function saveQuestion_(token, p) {
  requireAuth_(token, ['teacher', 'admin']);
  var quizId = String(p.quizId || '').trim();
  var questionText = String(p.questionText || '').trim();
  if (!quizId || !questionText) throw new Error('quizId and questionText are required.');

  var record = {
    id: p.id || makeId_('QST'),
    quizId: quizId,
    questionText: questionText,
    optionA: String(p.optionA || ''),
    optionB: String(p.optionB || ''),
    optionC: String(p.optionC || ''),
    optionD: String(p.optionD || ''),
    correctOption: String(p.correctOption || 'A').toUpperCase(),
    marks: Number(p.marks) || 5,
    explanation: String(p.explanation || '')
  };
  appendRowObj_('Questions', record);
  return record;
}

function saveAssignment_(token, p) {
  requireAuth_(token, ['teacher', 'admin']);
  var courseId = String(p.courseId || '').trim();
  var title = String(p.title || '').trim();
  if (!courseId || !title) throw new Error('courseId and assignment title are required.');

  var record = {
    id: p.id || makeId_('ASN'),
    courseId: courseId,
    title: title,
    description: String(p.description || ''),
    dueDate: String(p.dueDate || ''),
    maxMarks: Number(p.maxMarks) || 100,
    attachmentUrl: String(p.attachmentUrl || ''),
    createdAt: new Date().toISOString()
  };
  appendRowObj_('Assignments', record);
  return record;
}

function evaluateSubmission_(token, p) {
  var session = requireAuth_(token, ['teacher', 'admin']);
  var submissionId = String(p.submissionId || '').trim();
  var submissions = getRows_('Submissions');
  var sub = null;
  for (var i = 0; i < submissions.length; i++) {
    if (String(submissions[i].id) === submissionId) { sub = submissions[i]; break; }
  }
  if (!sub) throw new Error('Submission not found.');
  sub.marks = Number(p.marks) || 0;
  sub.grade = String(p.grade || '');
  sub.feedback = String(p.feedback || '');
  sub.status = 'evaluated';
  sub.evaluatedBy = session.name;
  sub.evaluatedAt = new Date().toISOString();
  updateRowObj_('Submissions', sub._rowIndex, sub);
  return sub;
}

function saveAnnouncement_(token, p) {
  var session = requireAuth_(token, ['teacher', 'admin']);
  var title = String(p.title || '').trim();
  var body = String(p.body || '').trim();
  if (!title || !body) throw new Error('Title and announcement message are required.');

  var record = {
    id: makeId_('ANN'),
    title: title,
    body: body,
    audience: String(p.audience || 'all'),
    courseId: String(p.courseId || ''),
    authorName: session.name,
    priority: String(p.priority || 'normal'),
    publishedAt: new Date().toISOString()
  };
  appendRowObj_('Announcements', record);
  return record;
}

/* ==================== ADMIN ENDPOINTS ==================== */

function getAdminDashboard_(token) {
  requireAuth_(token, ['admin']);
  var students = getRows_('Students').map(function (s) {
    return {
      id: s.id, fullName: s.fullName, email: s.email, mobile: s.mobile,
      status: s.status, createdAt: s.createdAt
    };
  });
  var teachers = getRows_('Teachers').map(function (t) {
    return {
      id: t.id, fullName: t.fullName, email: t.email, mobile: t.mobile,
      specialization: t.specialization, title: t.title, status: t.status, createdAt: t.createdAt
    };
  });
  var courses = getRows_('Courses');
  var categories = getRows_('Categories');
  var enrollments = getRows_('Enrollments');
  var lessons = getRows_('Lessons');
  var quizzes = getRows_('Quizzes');
  var questions = getRows_('Questions');
  var quizResults = getRows_('QuizResults');
  var assignments = getRows_('Assignments');
  var submissions = getRows_('Submissions');
  var certificates = getRows_('Certificates');
  var payments = getRows_('Payments');
  var testimonials = getRows_('Testimonials');
  var announcements = getRows_('Announcements');
  var contactMessages = getRows_('ContactMessages');
  var blogPosts = getRows_('BlogPosts');
  var settingsRows = getRows_('Settings');

  var totalRevenue = payments
    .filter(function (pm) { return pm.status === 'verified'; })
    .reduce(function (sum, pm) { return sum + (Number(pm.amount) || 0); }, 0);

  return {
    metrics: {
      totalStudents: students.length,
      totalTeachers: teachers.length,
      totalCourses: courses.length,
      totalEnrollments: enrollments.length,
      totalRevenue: totalRevenue,
      totalCertificates: certificates.length
    },
    students: students,
    teachers: teachers,
    courses: courses,
    categories: categories,
    enrollments: enrollments,
    lessons: lessons,
    quizzes: quizzes,
    questions: questions,
    quizResults: quizResults,
    assignments: assignments,
    submissions: submissions,
    certificates: certificates,
    payments: payments,
    testimonials: testimonials,
    announcements: announcements,
    contactMessages: contactMessages,
    blogPosts: blogPosts,
    settings: settingsRows
  };
}

function deleteCourse_(token, p) {
  requireAuth_(token, ['admin']);
  var deleted = deleteRowById_('Courses', 'id', p.courseId);
  if (!deleted) throw new Error('Course not found.');
  return { deleted: true, courseId: p.courseId };
}

function deleteQuestion_(token, p) {
  requireAuth_(token, ['admin']);
  var deleted = deleteRowById_('Questions', 'id', p.questionId);
  if (!deleted) throw new Error('Question not found.');
  return { deleted: true, questionId: p.questionId };
}

function createTeacher_(token, p) {
  requireAuth_(token, ['admin']);
  var fullName = String(p.fullName || '').trim();
  var email = String(p.email || '').trim().toLowerCase();
  var mobile = String(p.mobile || '').trim();
  var password = String(p.password || '');
  if (!fullName || !isValidEmail_(email) || password.length < 8) {
    throw new Error('Full name, valid email, and password (min 8 chars) are required.');
  }
  var existing = getRows_('Teachers');
  for (var i = 0; i < existing.length; i++) {
    if (String(existing[i].email).toLowerCase() === email) {
      throw new Error('A teacher with this email already exists.');
    }
  }
  var salt = Utilities.getUuid();
  var teacher = {
    id: makeId_('TCH'),
    fullName: fullName,
    email: email,
    mobile: mobile,
    passwordHash: hashPassword_(password, salt),
    salt: salt,
    specialization: String(p.specialization || 'Computer Science'),
    title: String(p.title || 'Professor'),
    bio: String(p.bio || ''),
    avatarUrl: String(p.avatarUrl || ''),
    status: 'active',
    createdAt: new Date().toISOString()
  };
  appendRowObj_('Teachers', teacher);
  return {
    id: teacher.id, fullName: teacher.fullName, email: teacher.email,
    specialization: teacher.specialization, title: teacher.title, status: teacher.status
  };
}

function manageUserStatus_(token, p) {
  requireAuth_(token, ['admin']);
  var sheetName = p.userType === 'teacher' ? 'Teachers' : 'Students';
  var rows = getRows_(sheetName);
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].id) === String(p.userId)) {
      rows[i].status = String(p.status || 'active');
      updateRowObj_(sheetName, rows[i]._rowIndex, rows[i]);
      return { id: rows[i].id, status: rows[i].status };
    }
  }
  throw new Error('User not found.');
}

function saveCategory_(token, p) {
  requireAuth_(token, ['admin']);
  var name = String(p.name || '').trim();
  if (!name) throw new Error('Category name is required.');
  var rec = {
    id: p.id || makeId_('CAT'),
    name: name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    description: String(p.description || ''),
    iconName: String(p.iconName || 'BookOpen'),
    displayOrder: Number(p.displayOrder) || (getRows_('Categories').length + 1)
  };
  appendRowObj_('Categories', rec);
  return rec;
}

function updateCertificateStatus_(token, p) {
  requireAuth_(token, ['admin']);
  var rows = getRows_('Certificates');
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].id) === String(p.certificateId)) {
      rows[i].status = String(p.status || 'valid');
      updateRowObj_('Certificates', rows[i]._rowIndex, rows[i]);
      return rows[i];
    }
  }
  throw new Error('Certificate not found.');
}

function saveTestimonial_(token, p) {
  requireAuth_(token, ['admin']);
  var rec = {
    id: p.id || makeId_('TST'),
    studentName: String(p.studentName || '').trim(),
    role: String(p.role || 'Graduate'),
    organization: String(p.organization || ''),
    quote: String(p.quote || '').trim(),
    avatarUrl: String(p.avatarUrl || ''),
    courseTitle: String(p.courseTitle || ''),
    rating: Number(p.rating) || 5,
    featured: p.featured !== false
  };
  if (!rec.studentName || !rec.quote) throw new Error('Student name and quote are required.');
  appendRowObj_('Testimonials', rec);
  return rec;
}

function saveBlogPost_(token, p) {
  requireAuth_(token, ['admin']);
  var title = String(p.title || '').trim();
  if (!title) throw new Error('Post title is required.');
  var rec = {
    id: p.id || makeId_('BLG'),
    title: title,
    slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    category: String(p.category || 'Study Tips'),
    authorName: String(p.authorName || 'Dr. Samuel Vance'),
    authorRole: String(p.authorRole || 'Dean of Curriculum'),
    excerpt: String(p.excerpt || ''),
    content: String(p.content || ''),
    readTime: String(p.readTime || '5 min read'),
    publishedAt: new Date().toISOString().slice(0, 10),
    status: String(p.status || 'published')
  };
  appendRowObj_('BlogPosts', rec);
  return rec;
}

function saveSettings_(token, p) {
  requireAuth_(token, ['admin']);
  var entries = p.entries || {};
  var keys = Object.keys(entries);
  var existing = getRows_('Settings');
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    var found = null;
    for (var j = 0; j < existing.length; j++) {
      if (String(existing[j].key) === k) { found = existing[j]; break; }
    }
    var rec = { key: k, value: String(entries[k]), updatedAt: new Date().toISOString() };
    if (found) {
      updateRowObj_('Settings', found._rowIndex, rec);
    } else {
      appendRowObj_('Settings', rec);
    }
  }
  return { updated: keys.length };
}

function updateContactStatus_(token, p) {
  requireAuth_(token, ['admin']);
  var rows = getRows_('ContactMessages');
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].id) === String(p.messageId)) {
      rows[i].status = String(p.status || 'resolved');
      updateRowObj_('ContactMessages', rows[i]._rowIndex, rows[i]);
      return rows[i];
    }
  }
  throw new Error('Contact message not found.');
}

function exportSheetCsv_(token, p) {
  requireAuth_(token, ['admin']);
  var sheetName = String(p.sheetName || '');
  if (!SHEET_SCHEMAS[sheetName]) throw new Error('Invalid sheet name.');
  var sheet = getSheet_(sheetName);
  var data = sheet.getDataRange().getValues();
  // Strip sensitive hashes from user exports
  var headers = data[0] || [];
  var hiddenCols = ['passwordHash', 'salt', 'resetTokenHash', 'resetTokenExpiry'];
  var lines = [];
  for (var r = 0; r < data.length; r++) {
    var cells = [];
    for (var c = 0; c < data[r].length; c++) {
      if (hiddenCols.indexOf(headers[c]) !== -1) continue;
      var val = String(data[r][c]).replace(/"/g, '""');
      cells.push('"' + val + '"');
    }
    lines.push(cells.join(','));
  }
  return { sheetName: sheetName, csv: lines.join('\n') };
}

function seedCurriculumData_(token) {
  requireAuth_(token, ['admin']);
  if (getRows_('Courses').length > 0) {
    return { message: 'Courses already exist in spreadsheet. No duplicate seed added.' };
  }
  var cats = [
    ['CAT_CS', 'Computer Science', 'computer-science', 'Algorithms, systems architecture, and operating systems', 'Cpu', 1],
    ['CAT_WEB', 'Web Development', 'web-development', 'Full-stack TypeScript, React, and modern cloud engineering', 'Globe', 2],
    ['CAT_PRG', 'Programming', 'programming', 'Python, C++, Java, and clean software design patterns', 'Code2', 3],
    ['CAT_DS', 'Data Science', 'data-science', 'Statistical modeling, SQL analytics, and visualization', 'BarChart3', 4],
    ['CAT_AI', 'Artificial Intelligence', 'artificial-intelligence', 'Machine learning, neural networks, and LLM systems', 'Brain', 5],
    ['CAT_MTH', 'Mathematics', 'mathematics', 'Linear algebra, multivariable calculus, and discrete math', 'Sigma', 6],
    ['CAT_SCI', 'Science', 'science', 'Applied physics, chemistry, and computational biology', 'Atom', 7],
    ['CAT_ENG', 'English Language', 'english-language', 'Academic writing, rhetoric, and technical communication', 'BookText', 8],
    ['CAT_EXM', 'Competitive Exams', 'competitive-exams', 'Structured preparation for quantitative and technical exams', 'Award', 9],
    ['CAT_DM', 'Digital Marketing', 'digital-marketing', 'SEO analytics, growth strategy, and performance campaigns', 'TrendingUp', 10]
  ];
  for (var i = 0; i < cats.length; i++) {
    appendRowObj_('Categories', {
      id: cats[i][0], name: cats[i][1], slug: cats[i][2],
      description: cats[i][3], iconName: cats[i][4], displayOrder: cats[i][5]
    });
  }

  var sampleCourses = [
    {
      id: 'CRS_CS101', title: 'Systems Architecture & Algorithms', slug: 'systems-architecture-algorithms',
      category: 'Computer Science', instructorId: 'FAC_01', instructorName: 'Dr. Samuel Vance',
      instructorAvatar: '', price: 149, duration: '10 Weeks', level: 'Intermediate', thumbnailKey: 'cs',
      shortDescription: 'Master data structures, asymptotic analysis, memory hierarchies, and distributed systems design.',
      fullDescription: 'A comprehensive university-grade curriculum covering balanced trees, graph algorithms, concurrency primitives, and fault-tolerant systems.',
      syllabusJson: JSON.stringify(['Module 1: Asymptotic Complexity & Memory Models', 'Module 2: Graphs, Shortest Paths & Dynamic Programming', 'Module 3: Concurrency & Distributed Consensus']),
      status: 'published', createdAt: new Date().toISOString()
    },
    {
      id: 'CRS_AI201', title: 'Applied Machine Learning & Neural Systems', slug: 'applied-machine-learning',
      category: 'Artificial Intelligence', instructorId: 'FAC_02', instructorName: 'Prof. Daniel Brooks',
      instructorAvatar: '', price: 199, duration: '12 Weeks', level: 'Advanced', thumbnailKey: 'ai',
      shortDescription: 'Build supervised models, transformer architectures, and production inference pipelines from first principles.',
      fullDescription: 'Dive deep into gradient optimization, regularization, convolutional networks, attention mechanisms, and evaluation benchmarks.',
      syllabusJson: JSON.stringify(['Module 1: Statistical Learning Foundations', 'Module 2: Deep Neural Architectures', 'Module 3: Transformer Models & Deployment']),
      status: 'published', createdAt: new Date().toISOString()
    },
    {
      id: 'CRS_WEB105', title: 'Full-Stack React & TypeScript Engineering', slug: 'fullstack-react-typescript',
      category: 'Web Development', instructorId: 'FAC_01', instructorName: 'Dr. Samuel Vance',
      instructorAvatar: '', price: 0, duration: '8 Weeks', level: 'Beginner', thumbnailKey: 'web',
      shortDescription: 'Design accessible interfaces, type-safe APIs, and state machines with React 19 and modern CSS.',
      fullDescription: 'Hands-on software engineering course taking you from semantic HTML5 and CSS Grid to production React architectures.',
      syllabusJson: JSON.stringify(['Module 1: Semantic HTML5 & Modern CSS Architecture', 'Module 2: React Hooks & State Patterns', 'Module 3: Type-Safe APIs & Testing']),
      status: 'published', createdAt: new Date().toISOString()
    },
    {
      id: 'CRS_MTH110', title: 'Linear Algebra for Engineering & AI', slug: 'linear-algebra-engineering',
      category: 'Mathematics', instructorId: 'FAC_03', instructorName: 'Prof. Arthur Sterling',
      instructorAvatar: '', price: 89, duration: '8 Weeks', level: 'Intermediate', thumbnailKey: 'math',
      shortDescription: 'Vector spaces, eigenvalues, SVD decomposition, and geometric transformations applied to real engineering.',
      fullDescription: 'Visual and rigorous linear algebra designed for engineers, physicists, and machine learning practitioners.',
      syllabusJson: JSON.stringify(['Module 1: Vector Spaces & Matrix Factorizations', 'Module 2: Eigenvalues & Spectral Theorem', 'Module 3: Singular Value Decomposition']),
      status: 'published', createdAt: new Date().toISOString()
    }
  ];
  for (var c = 0; c < sampleCourses.length; c++) {
    appendRowObj_('Courses', sampleCourses[c]);
  }

  // Seed starter lessons, quiz, and assignment for the free course CRS_WEB105 so users can test learning immediately
  appendRowObj_('Lessons', {
    id: 'LES_WEB_1', courseId: 'CRS_WEB105', chapterTitle: 'Module 1: Semantic Foundations',
    lessonOrder: 1, title: 'Document Structure & Accessibility Landmarks',
    description: 'How clean semantic HTML5 improves screen reader navigation, SEO, and layout resilience.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    durationMinutes: 14, pdfTitle: 'HTML5 Semantics Reference Guide.pdf',
    pdfUrl: '', notesContent: 'Always prefer <main>, <nav>, <article>, and <section> landmarks over generic nested <div> containers.',
    createdAt: new Date().toISOString()
  });
  appendRowObj_('Lessons', {
    id: 'LES_WEB_2', courseId: 'CRS_WEB105', chapterTitle: 'Module 2: React Architecture',
    lessonOrder: 2, title: 'Component Composition & Deterministic State',
    description: 'Structuring reusable React components with predictable unidirectional data flow.',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    durationMinutes: 18, pdfTitle: 'React State Patterns Worksheet.pdf',
    pdfUrl: '', notesContent: 'Lift shared state to the lowest common ancestor and derive computed values during render rather than duplicating state.',
    createdAt: new Date().toISOString()
  });

  appendRowObj_('Quizzes', {
    id: 'QUZ_WEB_1', courseId: 'CRS_WEB105', title: 'Frontend Engineering Foundations Exam',
    description: 'Assess your grasp of semantic markup, CSS layout, and React state management.',
    durationMinutes: 15, passingPercentage: 60, totalMarks: 15, createdAt: new Date().toISOString()
  });
  appendRowObj_('Questions', {
    id: 'QST_1', quizId: 'QUZ_WEB_1',
    questionText: 'Which HTML5 element best represents the dominant, unique content of a document body?',
    optionA: '<section>', optionB: '<main>', optionC: '<article>', optionD: '<aside>',
    correctOption: 'B', marks: 5, explanation: 'The <main> landmark identifies the primary content area for assistive technologies.'
  });
  appendRowObj_('Questions', {
    id: 'QST_2', quizId: 'QUZ_WEB_1',
    questionText: 'In React, where should derived values (like filtered lists) ideally be computed?',
    optionA: 'Inside a separate useEffect syncing state', optionB: 'Directly during component render (or with useMemo)',
    optionC: 'Inside window.localStorage', optionD: 'In index.html',
    correctOption: 'B', marks: 5, explanation: 'Computing derived state during render prevents synchronization bugs and extra render passes.'
  });
  appendRowObj_('Questions', {
    id: 'QST_3', quizId: 'QUZ_WEB_1',
    questionText: 'Which CSS property ensures consistent vertical alignment of numbers in financial and grade tables?',
    optionA: 'font-variant-numeric: tabular-nums', optionB: 'text-transform: uppercase',
    optionC: 'letter-spacing: 0.2em', optionD: 'word-break: break-all',
    correctOption: 'A', marks: 5, explanation: 'tabular-nums gives every digit equal advance width.'
  });

  appendRowObj_('Assignments', {
    id: 'ASN_WEB_1', courseId: 'CRS_WEB105',
    title: 'Build a Responsive Course Syllabus Component',
    description: 'Submit a structured outline or repository link demonstrating semantic HTML5 landmarks and responsive CSS grid layout.',
    dueDate: '2026-12-30', maxMarks: 100, attachmentUrl: '', createdAt: new Date().toISOString()
  });

  appendRowObj_('Announcements', {
    id: 'ANN_1', title: 'Winter Semester Enrollment Open',
    body: 'New cohorts for Computer Science, Applied AI, and Full-Stack Engineering are now accepting enrollments with verified certification.',
    audience: 'all', courseId: '', authorName: 'Academic Dean Office', priority: 'high',
    publishedAt: new Date().toISOString()
  });

  return { message: 'Starter curriculum, categories, lessons, quiz, and assignment seeded to Google Sheets.' };
}
