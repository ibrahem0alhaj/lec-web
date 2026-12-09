const translations = {
  username: 'اسم المستخدم', studentId: 'رقم الطالب', studentName: 'اسم الطالب',
  createCredentials: 'إنشاء حساب وتوليد بيانات الدخول',
  newCredentials: 'بيانات الدخول الجديدة', copyCredentials: 'نسخ بيانات الدخول',
  credentialsCopied: 'تم نسخ بيانات الدخول.', credentialsCopyFailed: 'حدّد بيانات الدخول وانسخها يدويًا.',
  changePassword: 'تغيير كلمة المرور', passwordChanged: 'تم تغيير كلمة المرور وتسجيل خروج الطالب.',
  passwordLength: 'من ١٠ إلى ١٢ حرفًا.',
  joinedAt: 'تاريخ الانضمام: {date}', filterSubject: 'التصفية حسب المادة',
  allSubjects: 'جميع المواد', joinedDate: 'تاريخ الإضافة', sortStudents: 'الترتيب',
  newestFirst: 'الأحدث أولًا', oldestFirst: 'الأقدم أولًا', noMatchingStudents: 'لا توجد حسابات تطابق التصفية.',
  matchingStudents: 'عدد الحسابات المطابقة: {count}',
  password: 'كلمة المرور', passwordHint: 'أدخل كلمة المرور',
  rememberSignIn: 'تذكّر تسجيل دخولي', rememberSignInHint: 'على هذا المتصفح لمدة {days} أيام.',
  rememberStudentSignInHint: 'على هذا المتصفح لمدة {days} يومًا.',
  showPassword: 'إظهار كلمة المرور', hidePassword: 'إخفاء كلمة المرور',
  show: 'إظهار', hide: 'إخفاء', signIn: 'تسجيل الدخول', signingIn: 'جارٍ تسجيل الدخول…',
  ownerLogin: 'دخول مالك الموقع', ownerIntro: 'سجّل الدخول لإدارة الموقع ومراجعة التخزين والحسابات.',
  ownerWorkspace: 'لوحة إدارة الموقع', overview: 'نظرة عامة', instructors: 'المُدرّسون',
  totalStudents: 'إجمالي الطلاب', activeStudents: 'الطلاب النشطون', visibleSubjects: 'المواد الظاهرة',
  pricedSubjects: 'مواد بأسعار منشورة أو محفوظة', assignments: 'اشتراكات المواد',
  flaggedStudents: 'طلاب لديهم تنبيهات', storage: 'التخزين', videoStorage: 'حجم المحاضرات',
  databaseStorage: 'حجم قاعدة البيانات', diskAvailable: 'المساحة المتاحة', diskTotal: 'سعة القرص',
  diskUsed: 'المساحة المستخدمة', diskUsedPercent: '{percent} من القرص مستخدم',
  ownerTraffic: 'حركة الموقع', ownerSpeed: 'سرعة الاستجابة', ownerContent: 'المحتوى حسب المادة',
  ownerAccounts: 'الحسابات والاشتراكات', ownerSummary: 'ملخّص الموقع',
  requests24: 'الطلبات في آخر ٢٤ ساعة', timeRiyadh: 'الوقت بتوقيت الرياض',
  last24: 'آخر ٢٤ ساعة', last7: 'آخر ٧ أيام', last30: 'آخر ٣٠ يومًا',
  requestCount: 'الطلبات', sentBytes: 'البيانات المُرسلة', sentVideo: 'بيانات الفيديو', sentHandouts: 'بيانات المرفقات',
  videoResponses: 'استجابات الفيديو', handoutResponses: 'استجابات المرفقات', activeStreams: 'عمليات بث جارية',
  trafficScope: 'تُجمّع القياسات بالساعة وتشمل البيانات التي أرسلها التطبيق في الردود المكتملة.',
  analyticsSince: 'تتوفر البيانات من {date}.',
  speedScope: 'من وصول الطلب إلى التطبيق حتى بدء الرد. الحدّ المئيني تقريبي، وقياس المتصفح يظهر منفصلًا.',
  averageStart: 'متوسط بدء الاستجابة', p95Start: 'زمن بدء ٩٥٪ من الردود',
  currentBrowser: 'آخر زمن للرد إلى متصفحك', milliseconds: '{value} مللي ثانية', moreThan: 'أكثر من {value}',
  clientErrors: 'ردود 4xx', serverErrors: 'ردود 5xx', abortedRequests: 'اتصالات انقطعت قبل اكتمال الرد',
  inactiveStudents: 'الطلاب غير النشطين', signedInStudents: 'طلاب لديهم جلسات سارية', linkedBrowsers: 'المتصفحات المرتبطة',
  activeInstructors: 'المُدرّسون النشطون', lectureMinutes: 'مدة المحاضرات المُسجّلة (بالدقائق)',
  handoutCount: 'المرفقات', handoutStorage: 'حجم المرفقات', posterCount: 'صور المعاينة', posterStorage: 'صور المعاينة ضمن قاعدة البيانات',
  contentBytes: 'حجم الفيديو والمرفقات',
  refreshOverview: 'تحديث البيانات',
  addInstructor: 'إضافة مُدرّس', instructorName: 'اسم المُدرّس', instructorAdded: 'تمت إضافة حساب المُدرّس.',
  instructorPasswordHint: '١٢ حرفًا على الأقل.', instructorPasswordSaved: 'تم تغيير كلمة المرور وتسجيل خروج المُدرّس.',
  disableInstructor: 'تعطيل', enableInstructor: 'تفعيل', instructorStatusSaved: 'تم تحديث حالة حساب المُدرّس.',
  deleteInstructor: 'حذف الحساب', instructorDeleted: 'تم حذف حساب المُدرّس.',
  deleteInstructorConfirm: 'هل تريد حذف حساب «{username}» نهائيًا؟ ستبقى المحاضرات المنشورة.',
  noInstructors: 'لم تُضف حسابات مُدرّسين بعد.',
  invalidUsername: 'استخدم من ٣ إلى ٤٠ حرفًا لاتينيًا أو رقمًا.',
  usernameInUse: 'اسم المستخدم مستخدم بالفعل.',
  instructorLogin: 'دخول المُدرّس',
  studentLogin: 'دخول الطالب',
  studentIntro: 'أدخل رقم الطالب وكلمة المرور، أو الصق بيانات الدخول التي نسخها لك المُدرّس.',
  signInLibraryTitle: 'محاضراتك الجامعية',
  signInLibraryDetail: 'شاهد المحاضرات المسجّلة وحمّل مرفقات المواد التي اشتركت فيها.',
  adminIntro: 'سجّل الدخول لرفع المحاضرات وإدارة اشتراكات المواد.',
  library: 'مكتبة المحاضرات', welcomeStudent: 'أهلًا، {name}',
  continueWatching: 'متابعة المشاهدة', resumeLecture: 'استئناف المحاضرة', stoppedAt: 'توقّفت عند',
  playbackSpeed: 'سرعة التشغيل', nextLecture: 'المحاضرة التالية',
  watchProgress: 'تقدّم المشاهدة', watchedLecture: 'تمت المشاهدة',
  markWatched: 'وضع علامة تمت المشاهدة', unmarkWatched: 'إلغاء علامة المشاهدة',
  watchedSaved: 'تم وضع علامة تمت المشاهدة.', watchedCleared: 'تم إلغاء علامة المشاهدة.',
  progressChanged: 'تغيّر تقدّمك في نافذة أخرى. جرّب مجددًا.', progressSaveFailed: 'تعذّر حفظ موضع المشاهدة.',
  mySubjects: 'موادي', lectureCount: 'عدد المحاضرات: {count}',
  subjectEmpty: 'لم تُنشر محاضرات لهذه المادة بعد.', noSubscriptions: 'لم يُفعّل المُدرّس اشتراكك في أي مادة بعد.', noAssignedSubjects: 'لا توجد مواد معيّنة.',
  subjects: 'المواد', studentSubjects: 'المواد المشترك بها', selectSubject: 'اختر مادة',
  lectureSection: 'القسم', unsectioned: 'بدون قسم', ungroupedLectures: 'محاضرات أخرى',
  addLectureSection: 'إضافة قسم للمادة', sectionName: 'اسم القسم', sectionAdded: 'تمت إضافة القسم.',
  sectionExists: 'يوجد قسم بهذا الاسم في المادة.', invalidSection: 'اختر قسمًا تابعًا للمادة.',
  organizeLecture: 'تنظيم المحاضرة', savePlacement: 'حفظ', placementSaved: 'تم حفظ موقع المحاضرة.',
  pricing: 'سعر الاشتراك', firstMidterm: 'الاختبار النصفي الأول',
  aboutSite: 'نبذة عن الموقع', introductionHint: 'يظهر هذا النص للزوار في صفحة سعر الاشتراك.',
  introductionSaved: 'تم حفظ النبذة.', saveIntroduction: 'حفظ النبذة',
  secondMidterm: 'الاختبار النصفي الثاني', final: 'الاختبار النهائي',
  noPrices: 'لم تُنشر أسعار الاشتراكات بعد.',
  editPrices: 'تعديل الأسعار', savePrices: 'حفظ الأسعار', pricesSaved: 'تم حفظ الأسعار.',
  pricesMissing: 'الأسعار غير مضافة', pricesCurrency: 'الأسعار بالريال السعودي',
  invalidPrice: 'أدخل الأسعار الثلاثة بالريال السعودي وبحد أقصى منزلتين عشريتين.',
  addSubject: 'إضافة مادة', subjectName: 'اسم المادة', subjectAdded: 'تمت إضافة المادة.',
  noSubjects: 'أضف مادة أولًا من قسم المواد.', noPublishedSubjects: 'لم تُضف أي مواد بعد.',
  deleteSubject: 'حذف المادة',
  deleteSubjectConfirm: 'هل تريد حذف «{name}» نهائيًا وإزالتها من اشتراكات الطلاب؟',
  subjectDeleted: 'تم حذف المادة.',
  subjectHasLectures: 'انقل محاضرات هذه المادة إلى مادة أخرى من قسم المحاضرات قبل حذفها.',
  hideSubject: 'إخفاء', restoreSubject: 'إظهار', hiddenSubject: 'مخفية',
  hideSubjectConfirm: 'هل تريد إخفاء «{name}» ومحاضراتها عن الطلاب؟',
  subjectHidden: 'تم إخفاء المادة.', subjectRestored: 'تم إظهار المادة.',
  subjectExists: 'اسم المادة موجود بالفعل.', invalidSubject: 'اختر مادة متاحة.',
  emptyLectures: 'لم تُنشر أي محاضرات بعد.',
  instructorWorkspace: 'لوحة المُدرّس',
  lectures: 'المحاضرات', students: 'الطلاب', upload: 'رفع محاضرة', uploading: 'جارٍ الرفع…',
  uploadSuccess: 'تم رفع المحاضرة.', manageLectures: 'المحاضرات المنشورة', title: 'عنوان المحاضرة', description: 'الوصف',
  subject: 'المادة', duration: 'المدة بالدقائق',
  videoFile: 'ملف الفيديو', selectVideo: 'اختر ملف الفيديو', supportedFiles: 'اختر MP4 أو WebM بحجم لا يتجاوز 600 ميبيبايت. تنسيق MP4 مدعوم في متصفحات أكثر.',
  approve: 'إضافة طالب',
  approveButton: 'حفظ الاشتراك', saving: 'جارٍ الحفظ…', approved: 'تم حفظ اشتراك الطالب.',
  studentAccounts: 'حسابات الطلاب', noStudents: 'لم تُضف أي حسابات طلاب بعد.',
  edit: 'تعديل', editStudent: 'تعديل اشتراك الطالب', newPassword: 'كلمة مرور جديدة',
  cancel: 'إلغاء', deleteStudent: 'حذف الطالب',
  deleteStudentConfirm: 'هل تريد حذف حساب «{name}» نهائيًا؟ ستُزال اشتراكاته وسيُسجّل خروجه فورًا.',
  studentDeleted: 'تم حذف حساب الطالب.', active: 'نشط', inactive: 'غير نشط',
  close: 'إغلاق', play: 'تشغيل {title}', preview: 'تشغيل', remove: 'حذف',
  removeConfirm: 'هل تريد حذف محاضرة «{title}» نهائيًا؟', removed: 'تم حذف المحاضرة.',
  length: '{count} دقيقة', loading: 'جارٍ التحميل…', retry: 'حاول مجددًا',
  failed: 'حدث خطأ. حاول مرة أخرى.', invalidLogin: 'اسم المستخدم أو كلمة المرور غير صحيحة.',
  emptyVideo: 'ملف الفيديو فارغ. اختر ملفًا آخر.',
  expired: 'اشتراكك غير نشط. تواصل مع المُدرّس.',
  rateLimit: 'محاولات كثيرة. انتظر قليلًا ثم حاول مرة أخرى.',
  deviceWarning: 'هذا الحساب مرتبط بمتصفح آخر. هذه المحاولة رقم {attempts}. سيصل تنبيه إلى المُدرّس عند المحاولة الرابعة.',
  deviceWarningNotified: 'هذا الحساب مرتبط بمتصفح آخر. تم تنبيه المُدرّس بعد {attempts} محاولات. تواصل معه إذا غيّرت متصفحك أو جهازك.',
  deviceAlerts: 'تنبيهات تسجيل الدخول',
  deviceLinked: 'متصفح مسجّل منذ {date}',
  deviceUnlinked: 'لم يُسجّل متصفح بعد.',
  blockedAttempts: 'محاولات من متصفح آخر: {count}',
  lastDeviceAttempt: 'آخر محاولة: {date}',
  resetDevice: 'إلغاء ربط المتصفح',
  resetDeviceConfirm: 'هل تريد إلغاء ربط متصفح {username}؟ سيُسجّل خروجه ويرتبط حسابه بالمتصفح الذي يسجّل الدخول بعد ذلك.',
  deviceReset: 'تم إلغاء ربط المتصفح ومسح التنبيه.',
  sessionEnded: 'انتهت جلسة المشاهدة. سجّل الدخول مجددًا.',
  fullscreen: 'ملء الشاشة',
  exitFullscreen: 'الخروج من ملء الشاشة',
  forbidden: 'لا تملك صلاحية تنفيذ هذا الإجراء.',
  required: 'سجّل الدخول للمتابعة.', tooLarge: 'اختر ملفًا بحجم 600 ميبيبايت أو أقل.',
  wrongType: 'اختر فيديو بتنسيق MP4 أو WebM.',
  playbackError: 'تعذّر تشغيل المحاضرة. تأكد من صلاحية اشتراكك أو تواصل مع المُدرّس.',
  videoFallback: 'يجب أن يدعم المتصفح تشغيل الفيديو لعرض هذه المحاضرة.',
  invalidField: 'تحقّق من هذه الخانة.', needsTitle: 'أدخل عنوان المحاضرة.',
  actionFor: '{action}: {name}'
}

const errorKeys = {
  SECTION_EXISTS: 'sectionExists',
  INVALID_SECTION: 'invalidSection',
  INVALID_LOGIN: 'invalidLogin',
  INVALID_USERNAME: 'invalidUsername',
  USERNAME_IN_USE: 'usernameInUse',
  INVALID_PRICE: 'invalidPrice',
  INVALID_SUBJECT: 'invalidSubject',
  SUBJECT_EXISTS: 'subjectExists',
  SUBJECT_HAS_LECTURES: 'subjectHasLectures',
  ACCESS_INACTIVE: 'expired',
  RATE_LIMITED: 'rateLimit',
  FORBIDDEN: 'forbidden',
  AUTH_REQUIRED: 'required',
  TOO_LARGE: 'tooLarge',
  UNSUPPORTED_TYPE: 'wrongType'
}

const ownerPath = /^\/control-[a-f0-9]{48}\/?$/.test(location.pathname)
  ? location.pathname.replace(/\/$/, '') : null
const role = ownerPath || /^\/(?:admin|instructor)\/?$/.test(location.pathname) ? 'admin' : 'student'
const dashboardPath = ownerPath || (role === 'admin' ? '/admin' : '/student')

const state = {
  role,
  session: null,
  tab: ownerPath ? 'overview' : 'lectures',
  overview: null,
  instructors: [],
  editingInstructor: null,
  lectures: [],
  sections: [],
  students: [],
  deviceAlerts: [],
  subjects: [],
  pricingSubject: null,
  introduction: '',
  editing: null,
  passwordStudent: null,
  newCredentials: null,
  studentFilters: { subject: '', date: '', sort: 'newest' },
  notice: null
}

const main = document.querySelector('#main')
const onPricingPage = /^\/prices\/?$/.test(location.pathname)
const siteHeader = document.querySelector('.site-header')
const studentLink = document.querySelector('#student-link')
const signOut = document.querySelector('#sign-out')

function t(key, values = {}) {
  return translations[key].replace(/\{(\w+)\}/g, (_, name) => values[name])
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character])
}

const word = (key, values) => escapeHTML(t(key, values))
const actionLabel = (action, name) => word('actionFor', { action: t(action), name })

async function request(path, { method = 'GET', data, keepalive = false } = {}) {
  const headers = {}
  if (method !== 'GET' && state.session?.csrfToken) headers['X-CSRF-Token'] = state.session.csrfToken
  if (data) headers['Content-Type'] = 'application/json'
  const response = await fetch(path, { method, headers, keepalive, body: data ? JSON.stringify(data) : undefined })
  const result = response.status === 204 || !response.headers.get('Content-Type')?.includes('application/json')
    ? null : await response.json()
  if (!response.ok) {
    throw Object.assign(new Error(result?.error), {
      code: result?.code,
      status: response.status,
      progress: result?.progress,
      attempts: result?.attempts,
      instructorNotified: result?.instructorNotified
    })
  }
  return result
}

function setNotice(element, message, success = false) {
  if (!element) return
  element.classList.toggle('success', success)
  element.textContent = message
}

function errorText(error) {
  if (error.code === 'DEVICE_MISMATCH') {
    return t(error.instructorNotified ? 'deviceWarningNotified' : 'deviceWarning', {
      attempts: new Intl.NumberFormat('ar-SA').format(error.attempts)
    })
  }
  const key = errorKeys[error.code] || (error.status === 413 ? 'tooLarge' : error.status === 415 ? 'wrongType' : null)
  return key ? t(key) : error.status >= 400 && error.status < 500 && error.message ? error.message : t('failed')
}

function renderShell() {
  const signedIn = Boolean(state.session?.user)
  siteHeader.hidden = !signedIn && !onPricingPage
  signOut.hidden = !signedIn
  studentLink.hidden = !onPricingPage
}

function authTemplate() {
  const admin = state.role === 'admin'
  const heading = ownerPath ? 'ownerLogin' : admin ? 'instructorLogin' : 'signIn'
  const intro = ownerPath ? 'ownerIntro' : admin ? 'adminIntro' : 'studentIntro'
  return `
    <div class="auth">
      <section class="auth-content" aria-labelledby="login-heading">
        <div class="auth-heading">
          <img class="brand-mark auth-logo" src="/ishraqat-fahm.webp" alt="إشراقة فهم" width="256" height="244">
          <h1 id="login-heading">${word(heading)}</h1>
        </div>
        <p class="intro">${word(intro)}</p>
        <form id="login-form">
          <label class="field">
            ${word(admin ? 'username' : 'studentId')}
            <input type="text" name="username" dir="ltr" autocomplete="username" autocapitalize="none" spellcheck="false"
              ${admin ? 'maxlength="40"' : 'maxlength="8" inputmode="numeric"'} required>
          </label>
          <div class="field">
            <label for="login-password">${word('password')}</label>
            <span class="password-field">
              <input id="login-password" type="password" name="password" autocomplete="current-password" maxlength="256" placeholder="${word('passwordHint')}" required>
              <button class="password-toggle" type="button" id="password-toggle" aria-controls="login-password" aria-label="${word('showPassword')}">${word('show')}</button>
            </span>
          </div>
          <label class="auth-remember">
            <input type="checkbox" name="rememberMe" aria-describedby="remember-hint">
            <span>${word('rememberSignIn')}</span>
          </label>
          <small id="remember-hint" class="remember-hint">${word(admin ? 'rememberSignInHint' : 'rememberStudentSignInHint', { days: arabicNumber.format(admin ? 7 : 30) })}</small>
          <p class="notice" id="login-notice" role="status"></p>
          <button type="submit" class="primary">${word('signIn')}</button>
        </form>
        <div class="auth-links">
          ${admin ? `<a class="header-link" href="/student">${word('studentLogin')}</a>` : `
            <a class="header-link" href="/prices">${word('pricing')}</a>
            <a class="header-link" href="/admin">${word('instructorLogin')}</a>`}
        </div>
      </section>
      <div class="auth-image" ${admin ? 'aria-hidden="true"' : ''}>
        ${admin ? '' : `<div class="auth-image-copy">
          <p class="auth-image-title">${word('signInLibraryTitle')}</p>
          <p>${word('signInLibraryDetail')}</p>
        </div>`}
      </div>
    </div>`
}

const pendingHandouts = new Map()
const handoutUrl = (lectureId, id) => '/api/lectures/' + lectureId + '/handouts/' + id

function handoutPicker(required = false) {
  return `<label class="field">مرفقات المحاضرة${required ? '' : ' (اختياري)'}
    <input type="file" name="handouts" multiple accept=".pdf,.doc,.docx,.ppt,.pptx,.txt" ${required ? 'required' : ''}>
    <small>يمكن اختيار عدة ملفات PDF أو Word أو PowerPoint أو TXT، بحد أقصى ٦٤ ميبيبايت لكل ملف.</small>
  </label>`
}

function handoutLinks(lecture, manage = false) {
  if (!lecture.handouts.length) return ''
  return `<div class="handout-list">${manage ? '' : '<strong>مرفقات المحاضرة</strong>'}
    ${lecture.handouts.map(item => `<div class="handout-row">
      <a download href="${handoutUrl(lecture.id, item.id)}">تنزيل <bdi>${escapeHTML(item.name)}</bdi></a>
      ${manage ? `<button class="text-button danger" type="button" data-delete-handout="${item.id}" aria-label="حذف ${escapeHTML(item.name)}">حذف</button>` : ''}
    </div>`).join('')}
  </div>`
}

function handoutManager(lecture) {
  const queue = pendingHandouts.get(lecture.id) || []
  return `<details class="handout-manager" data-manager="${lecture.id}" ${queue.length ? 'open' : ''}>
    <summary>إدارة المرفقات (${arabicNumber.format(lecture.handouts.length)})</summary>
    <div>${handoutLinks(lecture, true)}</div>
    <form data-add-handouts="${lecture.id}">${handoutPicker(true)}
      <button class="secondary" type="submit">رفع المرفقات</button></form>
    <div class="handout-queue" aria-live="polite">${queue.map(job => `<div class="handout-row" data-job="${job.id}">
      <bdi>${escapeHTML(job.name)}</bdi><span>${escapeHTML(job.status)}</span>
      ${job.file && job.failed ? `<button type="button" class="secondary" data-retry-handout="${job.id}">إعادة المحاولة</button>` : ''}
    </div>`).join('')}</div>
  </details>`
}

function lectureFiles(lecture, headingLevel) {
  if (!lecture.handouts.length) return ''
  return `<div class="lecture-files">
    <h${headingLevel}>ملفات المحاضرة</h${headingLevel}>
    <ul>${lecture.handouts.map(file => `
      <li><a download href="${handoutUrl(lecture.id, file.id)}" aria-label="تنزيل ${escapeHTML(file.name)}">
        <span class="file-format" dir="ltr" aria-hidden="true">${escapeHTML(file.name.split('.').pop().toUpperCase())}</span>
        <bdi>${escapeHTML(file.name)}</bdi>
        <span class="download-action" aria-hidden="true">تنزيل <span class="download-icon">↓</span></span>
      </a></li>`).join('')}</ul>
  </div>`
}

function resumePosition(progress) {
  return progress && !progress.watched && progress.positionSeconds < progress.durationSeconds ? progress.positionSeconds : 0
}

function lectureProgressBar(progress) {
  if (!progress?.durationSeconds || progress.positionSeconds <= 0 || progress.watched) return ''
  return `<progress class="lecture-progress-bar" value="${progress.positionSeconds}" max="${progress.durationSeconds}" aria-label="${word('watchProgress')}"></progress>`
}

function lectureProgressControls(lecture) {
  const watched = lecture.progress?.watched
  const action = watched ? 'unmarkWatched' : 'markWatched'
  return `${lectureProgressBar(lecture.progress)}
    <div class="lecture-watch-actions">
      ${watched ? `<span class="lecture-watched">${word('watchedLecture')}</span>` : ''}
      <button class="text-button" type="button" data-mark-watched="${escapeHTML(lecture.id)}" aria-label="${actionLabel(action, lecture.title)}">${word(action)}</button>
    </div>`
}

function playbackClock(seconds) {
  const whole = Math.floor(seconds)
  const parts = [Math.floor(whole / 60) % 60, whole % 60]
  if (whole >= 3600) parts.unshift(Math.floor(whole / 3600))
  return parts.map(value => playbackNumber.format(value)).join(':')
}

const playbackNumber = new Intl.NumberFormat('ar-SA', { useGrouping: false, minimumIntegerDigits: 2 })

function continueWatchingCard() {
  let recent
  for (const lecture of state.lectures) {
    if (resumePosition(lecture.progress) > 0 && (!recent || lecture.progress.updatedAt > recent.progress.updatedAt)) recent = lecture
  }
  if (!recent) return ''
  return `<section class="continue-card" aria-labelledby="continue-heading">
    <div class="continue-detail">
      <h2 id="continue-heading">${word('continueWatching')}</h2>
      <p class="continue-title" dir="auto">${escapeHTML(recent.title)}</p>
      <p class="continue-position">${word('stoppedAt')} <bdi dir="ltr">${escapeHTML(playbackClock(recent.progress.positionSeconds))}</bdi></p>
      ${lectureProgressBar(recent.progress)}
    </div>
    <button class="primary" type="button" data-play="${escapeHTML(recent.id)}" aria-label="${actionLabel('resumeLecture', recent.title)}">${word('resumeLecture')}</button>
  </section>`
}

function lectureCards(lectures, headingLevel = 3) {
  if (!lectures.length) return `<p class="empty subject-empty">${word('subjectEmpty')}</p>`
  return `<ul class="lecture-list">${lectures.map(lecture => `
    <li class="lecture-card">
      <button class="lecture-preview" type="button" data-play="${escapeHTML(lecture.id)}" aria-label="${word('play', { title: lecture.title })}">
        <img loading="lazy" decoding="async" alt="" src="/api/lectures/${escapeHTML(lecture.id)}/poster">
        <span class="preview-action"><i aria-hidden="true"></i>مشاهدة</span>
        ${lecture.durationMinutes ? `<span class="preview-duration">${word('length', { count: arabicNumber.format(lecture.durationMinutes) })}</span>` : ''}
      </button>
      <div class="lecture-body">
        <h${headingLevel} dir="auto">${escapeHTML(lecture.title)}</h${headingLevel}>
        ${lecture.description ? `<p dir="auto">${escapeHTML(lecture.description)}</p>` : ''}
        <div data-progress-card="${escapeHTML(lecture.id)}">${lectureProgressControls(lecture)}</div>
      </div>
      ${lectureFiles(lecture, headingLevel + 1)}
    </li>
  `).join('')}</ul>`
}

function subjectLectures(subjectId, lectures) {
  const sections = state.sections.filter(section => section.subjectId === subjectId)
  const groups = new Map(sections.map(section => [section.id, []]))
  const unsectioned = []
  for (const lecture of lectures) (groups.get(lecture.sectionId) ?? unsectioned).push(lecture)
  const published = sections.filter(section => groups.get(section.id).length)
  if (!published.length) return lectureCards(lectures)

  return published.map(section => `
    <section class="lecture-group" aria-labelledby="lecture-section-${section.id}">
      <h3 id="lecture-section-${section.id}" dir="auto">${escapeHTML(section.name)}</h3>
      ${lectureCards(groups.get(section.id), 4)}
    </section>`).join('') + (unsectioned.length ? `
    <section class="lecture-group" aria-labelledby="unsectioned-${subjectId}">
      <h3 id="unsectioned-${subjectId}">${word('ungroupedLectures')}</h3>
      ${lectureCards(unsectioned, 4)}
    </section>` : '')
}

function studentLibraryContents(student) {
  const subscriptions = student.subjects
  const lecturesBySubject = new Map(subscriptions.map(subject => [subject.id, []]))
  for (const lecture of state.lectures) lecturesBySubject.get(lecture.subjectId)?.push(lecture)

  return `
    ${subscriptions.length ? `
        <p class="notice" id="progress-notice" role="status"></p>
        <div id="continue-watching">${continueWatchingCard()}</div>
        <div class="library-layout">
          ${subscriptions.length > 1 ? `<nav class="library-nav" aria-labelledby="library-nav-heading">
            <h2 id="library-nav-heading">${word('mySubjects')}</h2>
            <ul>${subscriptions.map(subject => {
              const count = arabicNumber.format(lecturesBySubject.get(subject.id).length)
              return `<li>
                <a href="#subject-${subject.id}">
                  <span dir="auto">${escapeHTML(subject.name)}</span>
                  <span class="subject-count" aria-hidden="true">${count}</span>
                  <span class="sr-only">${word('lectureCount', { count })}</span>
                </a>
              </li>`
            }).join('')}</ul>
          </nav>` : ''}
          <div class="library-subjects">${subscriptions.map(subject => `
            <section class="subject-section" id="subject-${subject.id}" aria-labelledby="subject-title-${subject.id}" tabindex="-1">
              <h2 id="subject-title-${subject.id}" dir="auto">${escapeHTML(subject.name)}</h2>
              ${subjectLectures(subject.id, lecturesBySubject.get(subject.id))}
            </section>
          `).join('')}</div>
        </div>
      ` : `<p class="empty subject-empty">${word('noSubscriptions')}</p>`}`
}

function studentTemplate() {
  const student = state.session.user
  return `
    <div class="workspace student-library">
      <header class="student-header page-banner">
        <p class="student-greeting" dir="auto">${word('welcomeStudent', { name: student.name })}</p>
        <h1>${word('library')}</h1>
      </header>
      <div id="library-content">${studentLibraryContents(student)}</div>
      ${dialogTemplate()}
    </div>`
}

const progressWrites = new Map()
let playerProgress = null
const playbackRates = [.25, .5, .75, 1, 1.25, 1.5, 1.75, 2]
const playbackRateFormat = new Intl.NumberFormat('ar-SA', { maximumFractionDigits: 2 })
const playbackSettingsKey = 'ishraqat-fahm:playback-settings'
let playbackSettings = readPlaybackSettings()

function readPlaybackSettings() {
  let saved
  try {
    saved = JSON.parse(localStorage.getItem(playbackSettingsKey))
  } catch {
    // Playback still works when the browser blocks storage or the value is invalid.
  }
  return {
    rate: validPlaybackRate(saved?.rate) ? saved.rate : 1,
    volume: Number.isFinite(saved?.volume) && saved.volume >= 0 && saved.volume <= 1 ? saved.volume : 1,
    muted: saved?.muted === true
  }
}

function validPlaybackRate(rate) {
  return Number.isFinite(rate) && rate >= .25 && rate <= 4
}

function rememberPlaybackSettings(changes) {
  playbackSettings = { ...playbackSettings, ...changes }
  try {
    localStorage.setItem(playbackSettingsKey, JSON.stringify(playbackSettings))
  } catch {
    // Keep the settings for the current page when storage is unavailable.
  }
}

function playbackRateLabel(rate) {
  return playbackRateFormat.format(rate) + '×'
}

function updateLibraryProgress(lecture, progress) {
  lecture.progress = progress
  const card = document.querySelector(`[data-progress-card="${CSS.escape(lecture.id)}"]`)
  const focused = card?.contains(document.activeElement)
  if (card) card.innerHTML = lectureProgressControls(lecture)
  if (focused) card.querySelector('button').focus({ preventScroll: true })
  const shelf = document.querySelector('#continue-watching')
  if (shelf) {
    const previousFocus = shelf.contains(document.activeElement)
    shelf.innerHTML = continueWatchingCard()
    if (previousFocus) (shelf.querySelector('button') || main).focus({ preventScroll: true })
  }
}

function writeLectureProgress(id, data, keepalive = false) {
  const csrf = state.session?.csrfToken
  const previous = progressWrites.get(id)
  const write = (previous?.catch(() => {}) ?? Promise.resolve()).then(async () => {
    const lecture = state.lectures.find(item => item.id === id)
    if (!lecture || !csrf || state.session?.csrfToken !== csrf) return
    try {
      const result = await request('/api/lectures/' + encodeURIComponent(id) + '/progress', {
        method: 'PUT', data: { ...data, revision: lecture.progress?.revision ?? 0 }, keepalive
      })
      const current = state.lectures.find(item => item.id === id)
      if (current && state.session?.csrfToken === csrf && (current.progress?.revision ?? 0) <= result.progress.revision) {
        updateLibraryProgress(current, result.progress)
      }
    } catch (error) {
      const current = state.lectures.find(item => item.id === id)
      if (current && state.session?.csrfToken === csrf && error.code === 'PROGRESS_CHANGED' &&
          (current.progress?.revision ?? 0) <= (error.progress?.revision ?? 0)) {
        updateLibraryProgress(current, error.progress)
      }
      throw error
    }
  })
  progressWrites.set(id, write)
  const clear = () => { if (progressWrites.get(id) === write) progressWrites.delete(id) }
  write.then(clear, clear)
  return write
}

async function markLectureWatched(button) {
  const id = button.dataset.markWatched
  const lecture = state.lectures.find(item => item.id === id)
  if (!lecture || button.disabled) return
  const watched = !lecture.progress?.watched
  button.disabled = true
  const notice = document.querySelector('#progress-notice')
  setNotice(notice, '')
  try {
    await writeLectureProgress(id, { watched })
    setNotice(notice, t(watched ? 'watchedSaved' : 'watchedCleared'), true)
  } catch (error) {
    if (!sessionExpired(error)) setNotice(notice, error.code === 'PROGRESS_CHANGED' ? t('progressChanged') : errorText(error))
  } finally {
    button.disabled = false
    if (!button.isConnected && document.activeElement === document.body) {
      document.querySelector(`[data-mark-watched="${CSS.escape(id)}"]`)?.focus({ preventScroll: true })
    }
  }
}

function savePlayerProgress({ periodic = false, ended = false, keepalive = false } = {}) {
  const playback = playerProgress
  if (!playback || !playback.ready) return
  const { video } = playback
  const durationSeconds = video.duration
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0 || !Number.isFinite(video.currentTime)) return
  const now = performance.now()
  const positionSeconds = Math.min(durationSeconds, Math.round(Math.max(0, video.currentTime) * 10) / 10)
  if (periodic && now - playback.lastReport < 12_000) return
  if (!ended && Math.abs(positionSeconds - playback.lastPosition) < .5) return
  playback.lastReport = now
  playback.lastPosition = positionSeconds
  void writeLectureProgress(playback.id, { positionSeconds, durationSeconds, ended }, keepalive).catch(error => {
    if (playerProgress !== playback) return
    if (playback.lastPosition === positionSeconds) {
      playback.lastPosition = -1
    }
    if (error.code !== 'PROGRESS_CHANGED' && error.status !== 401 && error.status !== 403) {
      setNotice(playback.dialog.querySelector('#player-notice'), t('progressSaveFailed'))
    }
  })
}

function subjectOptions(selectedId) {
  return `<option value="">${word('selectSubject')}</option>` +
    state.subjects.filter(subject => subject.active)
      .map(subject => `<option value="${subject.id}" ${subject.id === selectedId ? 'selected' : ''}>${escapeHTML(subject.name)}</option>`).join('')
}

function sectionOptions(subjectId, selectedId) {
  return `<option value="">${word('unsectioned')}</option>` + state.sections
    .filter(section => section.subjectId === subjectId)
    .map(section => `<option value="${section.id}" ${section.id === selectedId ? 'selected' : ''}>${escapeHTML(section.name)}</option>`).join('')
}

function updateSectionSelect(form, selectedId) {
  const subjectId = Number(form.elements.subjectId.value)
  const select = form.elements.sectionId
  select.innerHTML = sectionOptions(subjectId, selectedId)
  select.disabled = !subjectId
}

function adminLectures() {
  const hasActiveSubjects = state.subjects.some(subject => subject.active)
  const sections = new Map(state.sections.map(section => [section.id, section.name]))
  const items = state.lectures.map(lecture => {
    const activeSubjectId = state.subjects.some(subject => subject.active && subject.id === lecture.subjectId) ? lecture.subjectId : null
    const section = sections.get(lecture.sectionId)
    return `
    <li>
      <div class="item-details">
        <strong dir="auto">${escapeHTML(lecture.title)}</strong>
        ${lecture.subject ? `<small dir="auto">${escapeHTML(lecture.subject)}</small>` : ''}
        ${section ? `<small dir="auto">${escapeHTML(section)}</small>` : ''}
      </div>
      <div class="item-actions lecture-manage-actions">
        <button type="button" class="text-button" data-play="${escapeHTML(lecture.id)}" aria-label="${actionLabel('preview', lecture.title)}">${word('preview')}</button>
        <button type="button" class="text-button danger" data-remove="${escapeHTML(lecture.id)}" aria-label="${actionLabel('remove', lecture.title)}">${word('remove')}</button>
      </div>
      ${hasActiveSubjects ? `<details class="lecture-placement">
        <summary>${word('organizeLecture')}</summary>
        <form data-move-lecture="${escapeHTML(lecture.id)}">
          <label class="field">${word('subject')}<select name="subjectId" required>${subjectOptions(activeSubjectId)}</select></label>
          <label class="field">${word('lectureSection')}
            <select name="sectionId" ${activeSubjectId ? '' : 'disabled'}>${sectionOptions(activeSubjectId, lecture.sectionId)}</select>
          </label>
          <button type="submit" class="secondary">${word('savePlacement')}</button>
          <p class="notice" role="status"></p>
        </form>
      </details>` : ''}
      ${handoutManager(lecture)}
    </li>`
  }).join('')
  return `
    <div class="admin-grid">
      <section class="panel" aria-labelledby="upload-heading">
        <h2 id="upload-heading">${word('upload')}</h2>
        ${hasActiveSubjects ? `<details class="section-creator">
          <summary>${word('addLectureSection')}</summary>
          <form id="lecture-section-form">
            <label class="field">${word('subject')}<select name="subjectId" required>${subjectOptions()}</select></label>
            <label class="field">${word('sectionName')}<input name="name" dir="auto" maxlength="100" required></label>
            <button type="submit" class="secondary">${word('addLectureSection')}</button>
            <p class="notice" role="status"></p>
          </form>
        </details><form id="upload-form">
          <label class="field">${word('title')}<input name="title" maxlength="160" required></label>
          <label class="field">${word('subject')}<select name="subjectId" required>${subjectOptions()}</select></label>
          <label class="field">${word('lectureSection')}<select name="sectionId" disabled>${sectionOptions()}</select></label>
          <label class="field">${word('description')}<textarea name="description" maxlength="2000"></textarea></label>
          <label class="field">${word('duration')}<input type="number" name="durationMinutes" min="1" max="1440" step="1"></label>
          <label class="field">${word('videoFile')}
            <span class="file-picker">
              <span aria-hidden="true">${word('selectVideo')}</span>
              <input type="file" name="video" aria-label="${word('videoFile')}" aria-describedby="video-file-hint" accept="video/mp4,video/webm,.mp4,.webm" required>
            </span>
            <small id="video-file-hint">${word('supportedFiles')}</small>
          </label>
          ${handoutPicker()}
          <button type="submit" class="primary">${word('upload')}</button>
          <progress id="upload-progress" max="100" aria-label="${word('uploading')}" hidden></progress>
          <p id="upload-notice" class="notice" role="status"></p>
        </form>` : `<p class="empty">${word('noSubjects')}</p><button type="button" class="secondary" data-tab="subjects">${word('subjects')}</button>`}
      </section>
      <section class="panel list-panel" aria-labelledby="manage-lectures-heading">
        <h2 id="manage-lectures-heading">${word('manageLectures')}</h2>
        ${items ? `<ul class="manage-list">${items}</ul>` : `<p class="empty">${word('emptyLectures')}</p>`}
      </section>
    </div>`
}

const deviceDate = new Intl.DateTimeFormat('ar-SA-u-ca-gregory', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Riyadh'
})
const arabicNumber = new Intl.NumberFormat('ar-SA')

function renderDeviceAlerts() {
  const container = document.querySelector('#device-alerts')
  if (!container) return
  container.hidden = state.deviceAlerts.length === 0
  container.innerHTML = state.deviceAlerts.length ? `
    <h2>${word('deviceAlerts')}</h2>
    <ul class="manage-list">${state.deviceAlerts.map(alert => `
      <li>
        <div class="item-details">
          <strong dir="auto">${escapeHTML(alert.name)}</strong> <small dir="ltr">${escapeHTML(alert.username)}</small>
          <small>${word('blockedAttempts', { count: arabicNumber.format(alert.attempts) })}</small>
          <small>${word('lastDeviceAttempt', { date: deviceDate.format(new Date(alert.lastAttempt)) })}</small>
        </div>
      </li>`).join('')}</ul>` : ''
}

const studentJoinDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Riyadh', year: 'numeric', month: '2-digit', day: '2-digit'
})

function filteredStudents() {
  const { subject, date, sort } = state.studentFilters
  const students = state.students.filter(student =>
    (!subject || student.subjects.some(item => item.id === Number(subject))) &&
    (!date || studentJoinDate.format(new Date(student.createdAt)) === date)
  )
  if (sort === 'oldest') students.reverse()
  return students
}

function studentResults(students = filteredStudents()) {
  if (!students.length) return `<p class="empty">${word(state.students.length ? 'noMatchingStudents' : 'noStudents')}</p>`
  return `<ul class="manage-list">${students.map(student => `
    <li>
      <div class="item-details">
        <strong dir="auto">${escapeHTML(student.name)}</strong>
        <small>${word('studentId')} <bdi dir="ltr">${escapeHTML(student.username)}</bdi> · ${word(student.active ? 'active' : 'inactive')}</small>
        <small>${word('joinedAt', { date: deviceDate.format(new Date(student.createdAt)) })}</small>
        <small>${student.subjects.length ? student.subjects.map(subject =>
          escapeHTML(subject.name) + (subject.active ? '' : ' (' + word('hiddenSubject') + ')')
        ).join('، ') : word('noAssignedSubjects')}</small>
        <small>${student.device ? word('deviceLinked', { date: deviceDate.format(new Date(student.device.linkedAt)) }) : word('deviceUnlinked')}</small>
      </div>
      <div class="item-actions">
        <button type="button" class="text-button" data-edit="${escapeHTML(student.username)}" aria-label="${actionLabel('edit', student.name)}">${word('edit')}</button>
        <button type="button" class="text-button" data-change-password="${escapeHTML(student.username)}" aria-label="${actionLabel('changePassword', student.name)}">${word('changePassword')}</button>
        ${student.device ? `<button type="button" class="text-button" data-reset-device="${escapeHTML(student.username)}" aria-label="${actionLabel('resetDevice', student.name)}">${word('resetDevice')}</button>` : ''}
        <button type="button" class="text-button danger" data-delete-student="${escapeHTML(student.username)}" aria-label="${actionLabel('deleteStudent', student.name)}">${word('deleteStudent')}</button>
      </div>
    </li>`).join('')}</ul>`
}

function adminStudents() {
  const editing = state.editing
  const passwordStudent = state.passwordStudent
  const assigned = new Set(editing?.subjects.map(subject => subject.id))
  const choices = state.subjects.filter(subject => subject.active || assigned.has(subject.id))
  const credentials = state.newCredentials
  const filters = state.studentFilters
  return `
    <div class="admin-grid">
      <section class="panel" aria-labelledby="approve-heading">
        <h2 id="approve-heading">${word(passwordStudent ? 'changePassword' : editing ? 'editStudent' : 'approve')}</h2>
        ${passwordStudent ? `
          <form id="student-password-form">
            <p><strong>${escapeHTML(passwordStudent.name)}</strong> · <bdi dir="ltr">${escapeHTML(passwordStudent.username)}</bdi></p>
            <label class="field">${word('newPassword')}
              <input type="password" name="password" dir="ltr" autocomplete="new-password" minlength="10" maxlength="12" required>
              <small>${word('passwordLength')}</small>
            </label>
            <button type="submit" class="primary">${word('changePassword')}</button>
            <button type="button" class="secondary" id="cancel-edit">${word('cancel')}</button>
            <p id="password-notice" class="notice" role="status"></p>
          </form>
        ` : `
          ${credentials ? `<section class="student-credentials">
            <h3 id="credentials-heading" tabindex="-1">${word('newCredentials')}</h3>
            <label class="field">${word('studentId')}<input dir="ltr" value="${escapeHTML(credentials.username)}" readonly></label>
            <label class="field">${word('password')}<input dir="ltr" value="${escapeHTML(credentials.password)}" readonly></label>
            <button type="button" class="secondary" id="copy-credentials">${word('copyCredentials')}</button>
            <p class="notice" id="copy-notice" role="status"></p>
          </section>` : ''}
          <form id="approval-form">
            ${editing ? `<p><strong>${escapeHTML(editing.name)}</strong> · <bdi dir="ltr">${escapeHTML(editing.username)}</bdi></p>`
            : `<label class="field">${word('studentName')}<input name="name" maxlength="120" dir="auto" required></label>`}
            <fieldset class="subject-choices">
              <legend>${word('studentSubjects')}</legend>
              ${choices.length ? choices.map(subject => `
                <label><input type="checkbox" name="subjectIds" value="${subject.id}" ${assigned.has(subject.id) ? 'checked' : ''}>
                  <span>${escapeHTML(subject.name)}${subject.active ? '' : ' (' + word('hiddenSubject') + ')'}</span>
                </label>`).join('') : `<p>${word('noSubjects')}</p>`}
            </fieldset>
            <button type="submit" class="primary" ${editing || choices.length ? '' : 'disabled'}>${word(editing ? 'approveButton' : 'createCredentials')}</button>
            ${editing ? `<button type="button" class="secondary" id="cancel-edit">${word('cancel')}</button>` : ''}
            <p id="approval-notice" class="notice" role="status"></p>
          </form>
        `}
      </section>
      <section class="panel list-panel" aria-labelledby="student-accounts-heading">
        <h2 id="student-accounts-heading">${word('studentAccounts')}</h2>
        ${state.students.length ? `<div class="student-filters" id="student-filters">
          <label class="field">${word('filterSubject')}
            <select name="subject"><option value="">${word('allSubjects')}</option>
              ${state.subjects.map(subject => `<option value="${subject.id}" ${filters.subject === String(subject.id) ? 'selected' : ''}>${escapeHTML(subject.name)}</option>`).join('')}
            </select>
          </label>
          <label class="field">${word('joinedDate')}<input type="date" name="date" value="${escapeHTML(filters.date)}"></label>
          <label class="field">${word('sortStudents')}<select name="sort">
            <option value="newest" ${filters.sort === 'newest' ? 'selected' : ''}>${word('newestFirst')}</option>
            <option value="oldest" ${filters.sort === 'oldest' ? 'selected' : ''}>${word('oldestFirst')}</option>
          </select></label>
        </div>` : ''}
        <p class="sr-only" id="student-filter-status" role="status"></p>
        <div id="student-results">${studentResults()}</div>
      </section>
    </div>`
}

const priceOptions = ['firstMidterm', 'secondMidterm', 'final']
const sarPrice = new Intl.NumberFormat('ar-SA', {
  style: 'currency', currency: 'SAR', minimumFractionDigits: 0, maximumFractionDigits: 2
})

function priceFields(prices) {
  return `<fieldset class="price-fields">
    <legend>${word('pricesCurrency')}</legend>
    ${priceOptions.map(option => `<label class="field">${word(option)}
      <input name="${option}" value="${prices ? prices[option] / 100 : ''}" inputmode="decimal" maxlength="17"
        pattern="[0-9٠-٩۰-۹]{1,14}([.٫][0-9٠-٩۰-۹]{1,2})?" required>
    </label>`).join('')}
  </fieldset>`
}

function pricingTemplate(subjects, introduction) {
  return `<div class="workspace pricing-page">
    <header class="pricing-heading page-banner">
      <h1>${word('pricing')}</h1>
      <p>${word('pricesCurrency')}</p>
    </header>
    ${introduction ? `<section class="panel pricing-introduction" aria-labelledby="pricing-introduction-heading">
      <h2 id="pricing-introduction-heading">${word('aboutSite')}</h2>
      <p dir="auto">${escapeHTML(introduction)}</p>
    </section>` : ''}
    ${subjects.length ? `<div class="pricing-grid">${subjects.map(subject => `
      <article class="price-card">
        <h2 dir="auto">${escapeHTML(subject.name)}</h2>
        <dl>${priceOptions.map(option => `<div>
          <dt>${word(option)}</dt><dd>${escapeHTML(sarPrice.format(subject.prices[option] / 100))}</dd>
        </div>`).join('')}</dl>
      </article>`).join('')}</div>` : `<p class="empty">${word('noPrices')}</p>`}
  </div>`
}

function adminSubjects() {
  const pricingSubject = state.pricingSubject
  const items = state.subjects.map(subject => `
    <li>
      <div class="item-details">
        <strong dir="auto">${escapeHTML(subject.name)}</strong>
        ${subject.active ? '' : `<small>${word('hiddenSubject')}</small>`}
        ${subject.prices ? '' : `<small>${word('pricesMissing')}</small>`}
      </div>
      <div class="item-actions">
        <button type="button" class="text-button" data-edit-prices="${subject.id}" aria-label="${actionLabel('editPrices', subject.name)}">${word('editPrices')}</button>
        <button type="button" class="text-button" data-subject-availability="${subject.id}" aria-label="${actionLabel(subject.active ? 'hideSubject' : 'restoreSubject', subject.name)}">
          ${word(subject.active ? 'hideSubject' : 'restoreSubject')}
        </button>
        <button type="button" class="text-button danger" data-delete-subject="${subject.id}" aria-label="${actionLabel('deleteSubject', subject.name)}">
          ${word('deleteSubject')}
        </button>
      </div>
    </li>`).join('')
  return `
    <div class="admin-grid">
      <section class="panel">
        <h2>${word(pricingSubject ? 'editPrices' : 'addSubject')}</h2>
        <form id="subject-form">
          ${pricingSubject ? `<p><strong dir="auto">${escapeHTML(pricingSubject.name)}</strong></p>`
            : `<label class="field">${word('subjectName')}<input name="name" maxlength="100" required></label>`}
          ${priceFields(pricingSubject?.prices)}
          <button type="submit" class="primary">${word(pricingSubject ? 'savePrices' : 'addSubject')}</button>
          ${pricingSubject ? `<button type="button" class="secondary" id="cancel-price-edit">${word('cancel')}</button>` : ''}
          <p id="subject-notice" class="notice" role="status"></p>
        </form>
      </section>
      <section class="panel list-panel">
        <h2>${word('subjects')}</h2>
        ${items ? `<ul class="manage-list">${items}</ul>` : `<p class="empty">${word('noPublishedSubjects')}</p>`}
      </section>
    </div>
    <section class="panel introduction-editor" aria-labelledby="introduction-heading">
      <h2 id="introduction-heading">${word('aboutSite')}</h2>
      <form id="pricing-introduction-form">
        <label class="field" for="pricing-introduction">${word('introductionHint')}</label>
        <textarea id="pricing-introduction" name="introduction" dir="auto" rows="5" maxlength="2000">${escapeHTML(state.introduction)}</textarea>
        <button type="submit" class="primary">${word('saveIntroduction')}</button>
        <p class="notice" role="status"></p>
      </form>
    </section>`
}

function dialogTemplate() {
  return `
    <dialog id="player-dialog" aria-labelledby="player-title">
      <div class="player-content">
        <div class="dialog-heading">
          <h2 id="player-title" dir="auto" tabindex="-1"></h2>
          <div class="player-actions">
            <button class="secondary" type="button" id="fullscreen-player">${word('fullscreen')}</button>
            <button class="secondary" type="button" id="close-player">${word('close')}</button>
          </div>
        </div>
        <div class="player-frame">
          <video controls playsinline controlslist="nodownload noremoteplayback nofullscreen" disablepictureinpicture disableremoteplayback preload="metadata">${word('videoFallback')}</video>
          ${state.session.user.role === 'student' ? `<span class="watermark" dir="ltr" aria-hidden="true">${escapeHTML(state.session.user.username)}</span>` : ''}
        </div>
        <div class="player-toolbar">
          <label class="player-speed">${word('playbackSpeed')}
            <select id="player-speed" dir="ltr">${playbackRates.map(rate =>
              `<option value="${rate}">${escapeHTML(playbackRateLabel(rate))}</option>`).join('')}
            </select>
          </label>
          ${state.session.user.role === 'student' ? `<button class="primary" type="button" id="next-lecture" hidden>
            ${word('nextLecture')} <bdi></bdi>
          </button>` : ''}
        </div>
        <div id="player-handouts"></div>
        <p class="notice" id="player-notice" role="status"></p>
      </div>
    </dialog>`
}

function formatBytes(size) {
  const units = ['بايت', 'ك.ب', 'م.ب', 'ج.ب', 'ت.ب']
  let index = 0
  while (size >= 1024 && index < units.length - 1) {
    size /= 1024
    index++
  }
  return decimalNumber.format(size) + ' ' + units[index]
}

const decimalNumber = new Intl.NumberFormat('ar-SA', { maximumFractionDigits: 1 })
const percentNumber = new Intl.NumberFormat('ar-SA', { style: 'percent' })
const chartHour = new Intl.DateTimeFormat('ar-SA-u-ca-gregory', {
  timeZone: 'Asia/Riyadh', hour: '2-digit', hourCycle: 'h23'
})

function ownerMetrics(values, className = 'owner-metrics') {
  return `<dl class="${className}">${values.map(([key, value]) =>
    `<div><dt>${word(key)}</dt><dd>${escapeHTML(value)}</dd></div>`).join('')}</dl>`
}

function ownerTraffic(traffic) {
  const mostRequests = Math.max(1, ...traffic.buckets.map(bucket => bucket.requests))
  const periods = [['last24', traffic.hours24], ['last7', traffic.days7], ['last30', traffic.days30]]
  return `
    <section class="panel owner-panel" aria-labelledby="owner-traffic-title">
      <h2 id="owner-traffic-title">${word('ownerTraffic')}</h2>
      <figure class="request-chart">
        <figcaption>${word('requests24')} <small>${word('timeRiyadh')}</small></figcaption>
        <ol>${traffic.buckets.map(bucket => {
          const time = chartHour.format(bucket.from)
          const tip = deviceDate.format(bucket.from) + ' · ' + t('requestCount') + ' ' + arabicNumber.format(bucket.requests)
          return `<li title="${escapeHTML(tip)}"><span class="request-bar" aria-hidden="true" style="--fill:${100 * bucket.requests / mostRequests}%"></span>
            <span class="sr-only">${escapeHTML(tip)}</span><span aria-hidden="true">${escapeHTML(time)}</span></li>`
        }).join('')}</ol>
      </figure>
      <div class="owner-periods">${periods.map(([key, data]) => `<section>
        <h3>${word(key)}</h3>
        ${ownerMetrics([
          ['requestCount', arabicNumber.format(data.requests)], ['sentBytes', formatBytes(data.bytesSent)],
          ['sentVideo', formatBytes(data.videoBytes)], ['sentHandouts', formatBytes(data.handoutBytes)],
          ['videoResponses', arabicNumber.format(data.videoResponses)], ['handoutResponses', arabicNumber.format(data.handoutResponses)]
        ], 'owner-details')}
      </section>`).join('')}</div>
      <p class="owner-note">${word('trafficScope')}${traffic.observedSince === null ? '' : ' ' + word('analyticsSince', { date: deviceDate.format(traffic.observedSince) })}</p>
    </section>`
}

function ownerOverview() {
  const overview = state.overview
  const recent = overview.traffic.hours24
  const diskUsed = overview.diskTotalBytes ? overview.diskUsedBytes / overview.diskTotalBytes : 0
  const count = value => arabicNumber.format(value)
  const time = value => value === null ? '—' : t('milliseconds', { value: count(value) })
  const counts = [
    ['totalStudents', overview.students], ['activeStudents', overview.activeStudents],
    ['inactiveStudents', overview.students - overview.activeStudents],
    ['signedInStudents', overview.signedInStudents], ['linkedBrowsers', overview.linkedBrowsers],
    ['instructors', overview.instructors], ['lectures', overview.lectures],
    ['activeInstructors', overview.activeInstructors], ['lectureMinutes', overview.lectureMinutes],
    ['subjects', overview.subjects], ['visibleSubjects', overview.visibleSubjects],
    ['pricedSubjects', overview.pricedSubjects], ['assignments', overview.assignments],
    ['flaggedStudents', overview.flaggedStudents], ['handoutCount', overview.handouts], ['posterCount', overview.posters]
  ]
  const storage = [
    ['diskUsed', overview.diskUsedBytes], ['diskAvailable', overview.diskAvailableBytes],
    ['videoStorage', overview.videoBytes], ['handoutStorage', overview.handoutBytes],
    ['databaseStorage', overview.databaseBytes], ['posterStorage', overview.posterBytes]
  ]
  return `
    <div class="owner-overview">
      <section aria-labelledby="owner-overview-title" class="owner-highlights">
        <div class="owner-section-heading">
          <h2 id="owner-overview-title">${word('ownerSummary')}</h2>
          <button type="button" class="secondary" id="refresh-overview">${word('refreshOverview')}</button>
        </div>
        ${ownerMetrics([
          ['totalStudents', count(overview.students)], ['lectures', count(overview.lectures)],
          ['diskAvailable', formatBytes(overview.diskAvailableBytes)], ['requests24', count(recent.requests)]
        ])}
      </section>
      <div class="owner-panel-grid">
        <section class="panel owner-panel" aria-labelledby="owner-storage-title">
          <h2 id="owner-storage-title">${word('storage')}</h2>
          <div class="storage-capacity">
            <div><span>${word('diskTotal')}</span><strong>${escapeHTML(formatBytes(overview.diskTotalBytes))}</strong></div>
            <meter aria-label="${word('diskUsed')}" min="0" max="1" value="${Math.min(1, Math.max(0, diskUsed))}"></meter>
            <small>${word('diskUsedPercent', { percent: percentNumber.format(diskUsed) })}</small>
          </div>
          ${ownerMetrics(storage.map(([key, value]) => [key, formatBytes(value)]), 'owner-details')}
        </section>
        <section class="panel owner-panel" aria-labelledby="owner-speed-title">
          <h2 id="owner-speed-title">${word('ownerSpeed')} <small>${word('last24')}</small></h2>
          ${ownerMetrics([
            ['averageStart', time(recent.averageStartMs)],
            ['p95Start', recent.p95OverMs ? t('moreThan', { value: time(recent.p95OverMs) }) : time(recent.p95StartMs)],
            ['currentBrowser', time(overview.browserLatencyMs)], ['activeStreams', count(overview.activeStreams)],
            ['clientErrors', count(recent.clientErrors)], ['serverErrors', count(recent.serverErrors)],
            ['abortedRequests', count(recent.aborted)]
          ], 'owner-details')}
          <p class="owner-note">${word('speedScope')}</p>
        </section>
      </div>
      ${ownerTraffic(overview.traffic)}
      <section class="panel owner-panel" aria-labelledby="owner-accounts-title">
        <h2 id="owner-accounts-title">${word('ownerAccounts')}</h2>
        ${ownerMetrics(counts.map(([key, value]) => [key, count(value)]), 'owner-details owner-detail-grid')}
      </section>
      <section class="panel owner-panel" aria-labelledby="owner-content-title">
        <h2 id="owner-content-title">${word('ownerContent')}</h2>
        ${overview.subjectUsage.length ? `<div class="owner-table" tabindex="0" role="region" aria-labelledby="owner-content-title"><table>
          <thead><tr><th scope="col">${word('subject')}</th><th scope="col">${word('lectures')}</th><th scope="col">${word('handoutCount')}</th><th scope="col">${word('contentBytes')}</th></tr></thead>
          <tbody>${overview.subjectUsage.map(subject => `<tr><th scope="row"><bdi>${escapeHTML(subject.name)}</bdi></th>
            <td>${count(subject.lectures)}</td><td>${count(subject.handouts)}</td><td>${escapeHTML(formatBytes(subject.videoBytes + subject.handoutBytes))}</td></tr>`).join('')}</tbody>
        </table></div>` : `<p class="empty">${word('noPublishedSubjects')}</p>`}
      </section>
    </div>`
}

function ownerInstructors() {
  const editing = state.editingInstructor
  return `
    <div class="admin-grid">
      <section class="panel">
        <h2>${word(editing ? 'changePassword' : 'addInstructor')}</h2>
        <form id="instructor-form">
          ${editing ? `<p><strong>${escapeHTML(editing.name)}</strong> · <bdi>${escapeHTML(editing.username)}</bdi></p>` : `
            <label class="field">${word('instructorName')}<input name="name" maxlength="120" dir="auto" required></label>
            <label class="field">${word('username')}<input name="username" dir="ltr" minlength="3" maxlength="40" autocomplete="off" required></label>
          `}
          <label class="field">${word('password')}
            <input type="password" name="password" minlength="12" maxlength="256" autocomplete="new-password" required>
            <small>${word('instructorPasswordHint')}</small>
          </label>
          <button type="submit" class="primary">${word(editing ? 'changePassword' : 'addInstructor')}</button>
          ${editing ? `<button type="button" class="secondary" id="cancel-instructor-edit">${word('cancel')}</button>` : ''}
          <p class="notice" id="instructor-notice" role="status"></p>
        </form>
      </section>
      <section class="panel list-panel">
        <h2>${word('instructors')}</h2>
        ${state.instructors.length ? `<ul class="manage-list">${state.instructors.map(instructor => `
          <li>
            <div class="item-details">
              <strong dir="auto">${escapeHTML(instructor.name)}</strong>
              <small><bdi>${escapeHTML(instructor.username)}</bdi> · ${word(instructor.active ? 'active' : 'inactive')}</small>
              <small>${word('joinedAt', { date: deviceDate.format(new Date(instructor.createdAt)) })}</small>
            </div>
            <div class="item-actions">
              <button type="button" class="text-button" data-instructor-edit="${escapeHTML(instructor.username)}" aria-label="${actionLabel('changePassword', instructor.name)}">${word('changePassword')}</button>
              <button type="button" class="text-button" data-instructor-toggle="${escapeHTML(instructor.username)}" aria-label="${actionLabel(instructor.active ? 'disableInstructor' : 'enableInstructor', instructor.name)}">
                ${word(instructor.active ? 'disableInstructor' : 'enableInstructor')}
              </button>
              <button type="button" class="text-button danger" data-instructor-delete="${escapeHTML(instructor.username)}" aria-label="${actionLabel('deleteInstructor', instructor.name)}">${word('deleteInstructor')}</button>
            </div>
          </li>`).join('')}</ul>` : `<p class="empty">${word('noInstructors')}</p>`}
      </section>
    </div>`
}

function adminTemplate() {
  const isOwner = ownerPath && state.session.user.owner
  const tabs = {
    ...(isOwner ? { overview: ownerOverview, instructors: ownerInstructors } : {}),
    lectures: adminLectures, subjects: adminSubjects, students: adminStudents
  }
  return `
    <div class="workspace management">
      <header class="management-heading page-banner">
        <h1>${word(isOwner ? 'ownerWorkspace' : 'instructorWorkspace')}</h1>
      </header>
      <div class="management-layout">
        <nav class="tabs" aria-label="${word(isOwner ? 'ownerWorkspace' : 'instructorWorkspace')}">
          ${Object.keys(tabs).map(tab => `<button type="button" data-tab="${tab}" aria-pressed="${state.tab === tab}">${word(tab)}</button>`).join('')}
        </nav>
        <div class="management-content">
          <p class="notice" id="admin-notice" role="status"></p>
          <section class="panel device-alerts" id="device-alerts" aria-live="polite" hidden></section>
          ${tabs[state.tab]()}
        </div>
      </div>
      ${dialogTemplate()}
    </div>`
}

function render() {
  renderShell()
  const user = state.session?.user
  document.body.classList.toggle('auth-page', !user)
  if (!user) {
    main.innerHTML = authTemplate()
    return
  }
  main.innerHTML = user.role === 'admin' ? adminTemplate() : studentTemplate()
  if (user.role === 'admin') renderDeviceAlerts()
  if (state.notice) setNotice(document.querySelector('#admin-notice'), t(state.notice), true)
  const dialog = document.querySelector('#player-dialog')
  const video = dialog.querySelector('video')
  const speed = dialog.querySelector('#player-speed')
  speed.addEventListener('change', () => { video.playbackRate = Number(speed.value) })
  video.addEventListener('ratechange', () => {
    if (!dialog.open || !validPlaybackRate(video.playbackRate)) return
    const rate = video.playbackRate
    if (!Array.from(speed.options).some(option => Number(option.value) === rate)) {
      speed.add(new Option(playbackRateLabel(rate), rate))
    }
    speed.value = rate
    if (rate !== playbackSettings.rate) rememberPlaybackSettings({ rate })
  })
  video.addEventListener('volumechange', () => {
    if (dialog.open && (video.volume !== playbackSettings.volume || video.muted !== playbackSettings.muted)) {
      rememberPlaybackSettings({ volume: video.volume, muted: video.muted })
    }
  })
  if (user.role === 'student') {
    video.addEventListener('loadedmetadata', () => {
      if (playerProgress?.video !== video) return
      if (playerProgress.resumeAt > 0 && Number.isFinite(video.duration)) {
        video.currentTime = Math.min(playerProgress.resumeAt, Math.max(0, video.duration - .25))
      }
      playerProgress.lastPosition = video.currentTime
      playerProgress.ready = true
    })
    video.addEventListener('timeupdate', () => savePlayerProgress({ periodic: true }))
    video.addEventListener('pause', () => savePlayerProgress())
    video.addEventListener('seeked', () => savePlayerProgress({ periodic: true }))
    video.addEventListener('ended', () => {
      savePlayerProgress({ ended: true })
      updateNextLecture(dialog)
    })
    for (const event of ['play', 'seeking', 'emptied']) {
      video.addEventListener(event, () => { dialog.querySelector('#next-lecture').hidden = true })
    }
  }
  dialog.addEventListener('fullscreenchange', () => updateFullscreenButton(dialog))
  for (const event of ['webkitbeginfullscreen', 'webkitendfullscreen']) {
    video.addEventListener(event, () => updateFullscreenButton(dialog))
  }
  dialog.addEventListener('cancel', event => {
    if (dialog.classList.contains('player-expanded')) {
      event.preventDefault()
      toggleFullscreen(dialog)
    }
  })
  dialog.addEventListener('close', () => {
    if (playerProgress?.dialog === dialog) {
      savePlayerProgress()
      playerProgress = null
    }
    delete dialog.dataset.lectureId
    if (dialog.contains(document.fullscreenElement)) document.exitFullscreen().catch(() => {})
    if (video.webkitDisplayingFullscreen) video.webkitExitFullscreen?.()
    dialog.classList.remove('player-expanded')
    updateFullscreenButton(dialog)
    video.pause()
    video.removeAttribute('src')
    video.load()
  })
  video.addEventListener('contextmenu', event => { event.preventDefault() })
  video.addEventListener('error', () => {
    if (dialog.open) setNotice(document.querySelector('#player-notice'), t('playbackError'))
  })
}

async function loadData({ alerts = false } = {}) {
  const user = state.session?.user
  if (!user) return
  if (user.role === 'student') {
    const { lectures, sections = [] } = await request('/api/lectures')
    state.lectures = lectures
    state.sections = sections
    return
  }
  const tab = state.tab
  const tabPaths = {
    lectures: '/api/lectures', students: '/api/students',
    overview: '/api/owner/overview', instructors: '/api/owner/instructors'
  }
  const started = performance.now()
  const panelRequest = tabPaths[tab] && request(tabPaths[tab])
  const [panel, subjects, deviceAlerts, pricing] = await Promise.all([
    tab === 'overview' ? panelRequest.then(data => ({ ...data, browserLatencyMs: Math.round(performance.now() - started) })) : panelRequest,
    ['lectures', 'subjects', 'students'].includes(tab) && request('/api/subjects'),
    alerts && request('/api/device-alerts'),
    tab === 'subjects' && request('/api/prices')
  ])
  if (panel) state[tab] = tab === 'overview' ? panel : panel[tab]
  if (tab === 'lectures') state.sections = panel.sections ?? []
  if (pricing) state.introduction = pricing.introduction ?? ''
  if (subjects) {
    state.subjects = subjects.subjects
    if (!state.subjects.some(subject => String(subject.id) === state.studentFilters.subject)) {
      state.studentFilters.subject = ''
    }
  }
  if (deviceAlerts) state.deviceAlerts = deviceAlerts.alerts
}

function sessionMatchesPage(user) {
  return user?.role === state.role && Boolean(user.owner) === Boolean(ownerPath)
}

async function initialize(signedInSession) {
  document.body.classList.remove('auth-page')
  renderShell()
  main.innerHTML = `<div class="workspace"><p role="status">${word('loading')}</p></div>`
  try {
    if (onPricingPage) {
      const { subjects, introduction } = await request('/api/prices')
      document.title = t('pricing') + ' | إشراقة فهم'
      main.innerHTML = pricingTemplate(subjects, introduction)
      return
    }
    const session = signedInSession ?? await request('/api/session')
    state.session = sessionMatchesPage(session.user) ? session : null
    await loadData({ alerts: true })
    render()
  } catch (error) {
    renderShell()
    main.innerHTML = `<div class="workspace"><p class="notice" role="status">${escapeHTML(errorText(error))}</p><button class="secondary" id="retry" type="button">${word('retry')}</button></div>`
  }
}

function setBusy(form, busy, key) {
  const submit = form.querySelector('[type="submit"]')
  submit.disabled = busy
  submit.textContent = t(key)
}

function focusRowAction(attribute, value) {
  const button = [...main.querySelectorAll(`button[${attribute}]`)]
    .find(item => item.getAttribute(attribute) === String(value))
  const target = button ?? main
  target.focus()
}

function returnToLogin(message) {
  state.session = null
  state.notice = null
  state.overview = null
  state.instructors = []
  pendingHandouts.clear()
  state.lectures = []
  state.sections = []
  state.subjects = []
  state.students = []
  state.deviceAlerts = []
  state.editing = null
  state.editingInstructor = null
  state.passwordStudent = null
  state.pricingSubject = null
  state.introduction = ''
  state.newCredentials = null
  state.studentFilters = { subject: '', date: '', sort: 'newest' }
  state.tab = ownerPath ? 'overview' : 'lectures'
  const player = document.querySelector('#player-dialog')
  if (player?.open) player.close()
  render()
  setNotice(document.querySelector('#login-notice'), message)
  document.querySelector('#login-form input[name="username"]').focus()
}

function sessionExpired(error) {
  if (error.status !== 401 && error.code !== 'ACCESS_INACTIVE') return false
  returnToLogin(errorText(error))
  return true
}

async function login(form) {
  const data = Object.fromEntries(new FormData(form))
  data.rememberMe = form.elements.rememberMe.checked
  data.role = state.role
  const notice = document.querySelector('#login-notice')
  setNotice(notice, '')
  setBusy(form, true, 'signingIn')
  try {
    const session = await request(ownerPath ? ownerPath + '/login' : '/api/login', { method: 'POST', data })
    history.replaceState(null, '', dashboardPath)
    await initialize(session)
    main.focus({ preventScroll: true })
    window.scrollTo(0, 0)
  } catch (error) {
    setNotice(notice, errorText(error))
  } finally {
    setBusy(form, false, 'signIn')
  }
}

function uploadFile(method, url, file, mimeType, progress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open(method, url)
    xhr.responseType = 'json'
    xhr.setRequestHeader('Content-Type', mimeType)
    xhr.setRequestHeader('X-CSRF-Token', state.session.csrfToken)
    xhr.upload.addEventListener('progress', event => {
      if (event.lengthComputable) progress.value = (event.loaded * 100) / event.total
    })
    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300 && xhr.response) resolve(xhr.response)
      else reject(Object.assign(new Error(xhr.response?.error), { status: xhr.status, code: xhr.response?.code }))
    })
    xhr.addEventListener('error', () => reject(new Error('Upload connection failed')))
    xhr.addEventListener('abort', () => reject(new Error('Upload interrupted')))
    xhr.send(file)
  })
}

async function upload(form) {
  const data = new FormData(form)
  const file = data.get('video')
  const notice = document.querySelector('#upload-notice')
  if (!file?.size) {
    setNotice(notice, t('emptyVideo'))
    form.elements.namedItem('video').focus()
    return
  }
  const mimeType = ['video/mp4', 'video/webm'].includes(file.type) ? file.type
    : /\.mp4$/i.test(file.name) ? 'video/mp4' : /\.webm$/i.test(file.name) ? 'video/webm' : ''
  if (!mimeType) {
    setNotice(notice, t('wrongType'))
    form.elements.namedItem('video').focus()
    return
  }
  if (file.size > 600 * 1024 * 1024) {
    setNotice(notice, t('tooLarge'))
    form.elements.namedItem('video').focus()
    return
  }
  const handouts = [...form.elements.handouts.files]
  data.delete('handouts')
  data.delete('video')
  const metadata = new URLSearchParams()
  for (const [key, value] of data.entries()) {
    if (value.trim()) metadata.set(key, value.trim())
  }
  if (!metadata.has('title')) {
    setNotice(notice, t('needsTitle'))
    form.elements.namedItem('title').focus()
    return
  }
  const progress = document.querySelector('#upload-progress')
  progress.hidden = false
  progress.removeAttribute('value')
  setNotice(notice, '')
  setBusy(form, true, 'uploading')
  try {
    const { lecture } = await uploadFile('POST', '/api/lectures?' + metadata, file, mimeType, progress)
    state.lectures.unshift(lecture)
    state.notice = 'uploadSuccess'
    render()
    if (handouts.length) {
      main.querySelector(`[data-manager="${lecture.id}"]`).scrollIntoView({ block: 'start' })
      await addHandouts(lecture.id, handouts)
    } else document.querySelector('#upload-form input[name="title"]')?.focus()
  } catch (error) {
    if (!sessionExpired(error)) setNotice(notice, errorText(error))
  } finally {
    progress.hidden = true
    setBusy(form, false, 'upload')
  }
}

function updateManager(lecture) {
  const manager = main.querySelector(`[data-manager="${lecture.id}"]`)
  manager.outerHTML = handoutManager(lecture)
  main.querySelector(`[data-manager="${lecture.id}"]`).open = true
}

async function sendHandout(lecture, job) {
  job.failed = false
  job.status = 'جارٍ الرفع…'
  updateManager(lecture)
  const row = main.querySelector(`[data-job="${job.id}"]`)
  const progress = document.createElement('progress')
  progress.max = 100
  progress.setAttribute('aria-label', 'رفع ' + job.name)
  row.append(progress)
  try {
    const url = handoutUrl(lecture.id, job.id) + '?' + new URLSearchParams({ name: job.name })
    const { handout } = await uploadFile('PUT', url, job.file, 'application/octet-stream', progress)
    if (!lecture.handouts.some(item => item.id === handout.id)) lecture.handouts.push(handout)
    job.file = null
    job.status = 'تم الرفع'
  } catch (error) {
    if (sessionExpired(error)) return
    job.failed = true
    job.status = 'تعذّر الرفع. ' + (error.status === 413 ? 'الحد الأقصى ٦٤ ميبيبايت.' : errorText(error))
  }
  updateManager(lecture)
}

async function addHandouts(lectureId, files) {
  const lecture = state.lectures.find(item => item.id === lectureId)
  const jobs = files.map(file => ({
    id: Array.from(crypto.getRandomValues(new Uint8Array(18)), byte => byte.toString(16).padStart(2, '0')).join(''),
    name: file.name, file, status: 'في الانتظار'
  }))
  const previous = pendingHandouts.get(lectureId) || []
  pendingHandouts.set(lectureId, [...previous.filter(job => job.failed), ...jobs])
  for (const job of jobs) {
    if (!state.session) break
    await sendHandout(lecture, job)
  }
}

async function manageHandout(button) {
  const lectureId = button.closest('[data-manager]').dataset.manager
  const lecture = state.lectures.find(item => item.id === lectureId)
  const queue = pendingHandouts.get(lectureId) || []
  if (button.dataset.retryHandout) {
    await sendHandout(lecture, queue.find(job => job.id === button.dataset.retryHandout))
    return
  }
  const id = button.dataset.deleteHandout
  const item = lecture.handouts.find(handout => handout.id === id)
  if (!window.confirm('حذف المرفق «' + item.name + '»؟')) return
  try {
    await request(handoutUrl(lectureId, id), { method: 'DELETE' })
    lecture.handouts = lecture.handouts.filter(handout => handout.id !== id)
    pendingHandouts.set(lectureId, queue.filter(job => job.id !== id))
    updateManager(lecture)
  } catch (error) {
    if (!sessionExpired(error)) setNotice(document.querySelector('#admin-notice'), errorText(error))
  }
}

async function approve(form) {
  const fields = new FormData(form)
  const editing = state.editing
  const subjectIds = fields.getAll('subjectIds').map(Number)
  const notice = document.querySelector('#approval-notice')
  if (!editing && !subjectIds.length) {
    setNotice(notice, t('invalidSubject'))
    return
  }
  setNotice(notice, '')
  setBusy(form, true, 'saving')
  try {
    const result = await request('/api/students', editing
      ? { method: 'PUT', data: { username: editing.username, subjectIds } }
      : { method: 'POST', data: { name: fields.get('name'), subjectIds } })
    if (editing) {
      state.students = state.students.map(student => student.username === editing.username ? result.student : student)
    } else {
      state.students.unshift(result.student)
      state.newCredentials = result.credentials
    }
    state.editing = null
    state.notice = editing ? 'approved' : null
    render()
    if (editing) focusRowAction('data-edit', editing.username)
    else document.querySelector('#credentials-heading').focus()
  } catch (error) {
    if (!sessionExpired(error)) setNotice(notice, errorText(error))
  } finally {
    setBusy(form, false, editing ? 'approveButton' : 'createCredentials')
  }
}

async function changeStudentPassword(form) {
  const notice = document.querySelector('#password-notice')
  const password = new FormData(form).get('password')
  const { username } = state.passwordStudent
  setBusy(form, true, 'saving')
  try {
    await request('/api/students/password', {
      method: 'POST', data: { username, password }
    })
    state.passwordStudent = null
    state.notice = 'passwordChanged'
    render()
    focusRowAction('data-change-password', username)
  } catch (error) {
    if (!sessionExpired(error)) setNotice(notice, errorText(error))
  } finally {
    setBusy(form, false, 'changePassword')
  }
}

async function copyCredentials() {
  const credentials = state.newCredentials
  if (!credentials) return
  const notice = document.querySelector('#copy-notice')
  try {
    await navigator.clipboard.writeText(t('studentId') + ': ' + credentials.username + '\n' +
      t('password') + ': ' + credentials.password + '\n' + new URL('/student', location.origin).href)
    setNotice(notice, t('credentialsCopied'), true)
  } catch {
    setNotice(notice, t('credentialsCopyFailed'))
  }
}

function pasteStudentCredentials(event) {
  const form = event.target.closest('#login-form')
  if (!form || state.role !== 'student' || !event.clipboardData) return

  const text = event.clipboardData.getData('text/plain').replace(/\p{Bidi_Control}/gu, '')
  const lines = text.split(/\r?\n/).map(line => line.trim())
  const copiedField = label => lines.find(line => line.startsWith(label + ':'))?.slice(label.length + 1).trim()
  const studentId = copiedField(t('studentId')) ?? (event.target.name === 'username' ? text.trim() : '')
  const password = copiedField(t('password'))
  const validId = /^[0-9٠-٩۰-۹]{8}$/.test(studentId)
  const validPassword = /^[A-Za-z0-9_-]{12}$/.test(password ?? '')
  if (!validId && !validPassword) return

  event.preventDefault()
  if (validId) form.elements.username.value = studentId
  if (validPassword) form.elements.password.value = password
}

async function saveSubject(form) {
  const notice = document.querySelector('#subject-notice')
  const subject = state.pricingSubject
  const fields = new FormData(form)
  const prices = Object.fromEntries(priceOptions.map(option => [option, fields.get(option)]))
  setBusy(form, true, 'saving')
  try {
    if (subject) {
      await request('/api/subjects/' + subject.id + '/prices', { method: 'PUT', data: { prices } })
    } else {
      await request('/api/subjects', { method: 'POST', data: { name: fields.get('name'), prices } })
    }
    await loadData()
    state.pricingSubject = null
    state.notice = subject ? 'pricesSaved' : 'subjectAdded'
    render()
    if (subject) focusRowAction('data-edit-prices', subject.id)
    else document.querySelector('#subject-form input[name="name"]')?.focus()
  } catch (error) {
    if (!sessionExpired(error)) setNotice(notice, errorText(error))
  } finally {
    setBusy(form, false, subject ? 'savePrices' : 'addSubject')
  }
}

async function addLectureSection(form) {
  const fields = new FormData(form)
  const subjectId = Number(fields.get('subjectId'))
  const notice = form.querySelector('.notice')
  setNotice(notice, '')
  setBusy(form, true, 'saving')
  try {
    const { section } = await request('/api/subjects/' + subjectId + '/sections', {
      method: 'POST', data: { name: fields.get('name') }
    })
    state.sections.push(section)
    const upload = document.querySelector('#upload-form')
    if (!upload.elements.subjectId.value || Number(upload.elements.subjectId.value) === subjectId) {
      upload.elements.subjectId.value = subjectId
      updateSectionSelect(upload, section.id)
    }
    for (const placement of main.querySelectorAll('form[data-move-lecture]')) {
      if (Number(placement.elements.subjectId.value) === subjectId) {
        updateSectionSelect(placement, Number(placement.elements.sectionId.value))
      }
    }
    if (form.elements.name.value === fields.get('name')) form.elements.name.value = ''
    setNotice(notice, t('sectionAdded'), true)
    form.elements.name.focus()
  } catch (error) {
    if (!sessionExpired(error)) setNotice(notice, errorText(error))
  } finally {
    setBusy(form, false, 'addLectureSection')
  }
}

async function saveIntroduction(form) {
  const field = form.elements.introduction
  const notice = form.querySelector('.notice')
  field.readOnly = true
  setNotice(notice, '')
  setBusy(form, true, 'saving')
  try {
    const { introduction } = await request('/api/prices/introduction', {
      method: 'PUT', data: { introduction: field.value }
    })
    state.introduction = introduction
    field.value = introduction
    setNotice(notice, t('introductionSaved'), true)
  } catch (error) {
    if (!sessionExpired(error)) setNotice(notice, errorText(error))
  } finally {
    field.readOnly = false
    setBusy(form, false, 'saveIntroduction')
  }
}

async function moveLecture(form) {
  const fields = new FormData(form)
  const subjectId = Number(fields.get('subjectId'))
  const sectionId = Number(fields.get('sectionId')) || null
  const id = form.dataset.moveLecture
  const notice = form.querySelector('.notice')
  setNotice(notice, '')
  setBusy(form, true, 'saving')
  try {
    const { lecture } = await request('/api/lectures/' + encodeURIComponent(id), {
      method: 'PATCH', data: { subjectId, sectionId }
    })
    state.lectures = state.lectures.map(item => item.id === lecture.id ? lecture : item)
    state.notice = 'placementSaved'
    render()
    focusRowAction('data-play', id)
  } catch (error) {
    if (!sessionExpired(error)) setNotice(notice, errorText(error))
  } finally {
    setBusy(form, false, 'savePlacement')
  }
}

function updateFullscreenButton(dialog) {
  const video = dialog.querySelector('video')
  const expanded = dialog.contains(document.fullscreenElement) ||
    video.webkitDisplayingFullscreen || dialog.classList.contains('player-expanded')
  dialog.querySelector('#fullscreen-player').textContent = t(expanded ? 'exitFullscreen' : 'fullscreen')
}

async function toggleFullscreen(dialog) {
  const content = dialog.querySelector('.player-content')
  const video = dialog.querySelector('video')
  if (document.fullscreenElement === content) {
    await document.exitFullscreen().catch(() => {})
  } else if (video.webkitDisplayingFullscreen) {
    video.webkitExitFullscreen?.()
  } else if (dialog.classList.contains('player-expanded')) {
    dialog.classList.remove('player-expanded')
  } else {
    await enterFullscreen(dialog, content, video)
  }
  updateFullscreenButton(dialog)
}

async function enterFullscreen(dialog, content, video) {
  if (document.fullscreenEnabled && content.requestFullscreen) {
    try {
      await content.requestFullscreen()
      return
    } catch {
      // In an embedded preview the host can deny element fullscreen.
    }
  } else if (video.webkitEnterFullscreen && video.webkitSupportsFullscreen) {
    try {
      // Mobile Safari only supports native video fullscreen on some devices.
      video.webkitEnterFullscreen()
      return
    } catch {
      // Keep the page-sized player available if native fullscreen is denied.
    }
  }
  if (dialog.open) dialog.classList.add('player-expanded')
}

function openPlayer(id) {
  const lecture = state.lectures.find(item => String(item.id) === id)
  if (!lecture) return
  const dialog = document.querySelector('#player-dialog')
  if (dialog.open) return
  playLecture(dialog, lecture)
}

function nextLecture(dialog) {
  if (!dialog.open || state.session?.user?.role !== 'student' || !dialog.querySelector('video').ended) return
  const index = state.lectures.findIndex(lecture => String(lecture.id) === dialog.dataset.lectureId)
  if (index < 0) return
  // The library lists newest first. Play lectures from older to newer within the subject.
  const { subjectId } = state.lectures[index]
  return state.lectures.findLast((lecture, position) => position < index && lecture.subjectId === subjectId)
}

function updateNextLecture(dialog) {
  const button = dialog.querySelector('#next-lecture')
  if (!button) return
  const lecture = nextLecture(dialog)
  button.hidden = !lecture
  if (lecture) button.querySelector('bdi').textContent = lecture.title
}

function playLecture(dialog, lecture) {
  const id = String(lecture.id)
  const video = dialog.querySelector('video')
  const title = dialog.querySelector('#player-title')
  const switchingLecture = dialog.open
  if (state.session?.user?.role === 'student') {
    playerProgress = { id, video, dialog, resumeAt: resumePosition(lecture.progress), ready: false, lastReport: performance.now(), lastPosition: 0 }
    dialog.querySelector('#next-lecture').hidden = true
  }
  dialog.dataset.lectureId = id
  title.textContent = lecture.title
  dialog.querySelector('#player-handouts').innerHTML = handoutLinks(lecture)
  setNotice(dialog.querySelector('#player-notice'), '')
  if (!switchingLecture) dialog.showModal()
  else title.focus({ preventScroll: true })
  const { rate, volume, muted } = playbackSettings
  video.defaultPlaybackRate = rate
  video.src = '/api/lectures/' + encodeURIComponent(id) + '/video'
  video.playbackRate = rate
  video.volume = volume
  video.muted = muted
  dialog.querySelector('#player-speed').value = rate
  video.play().catch(() => {})
}

async function saveInstructor(form) {
  const editing = state.editingInstructor
  const data = Object.fromEntries(new FormData(form))
  if (editing) data.username = editing.username
  const label = editing ? 'changePassword' : 'addInstructor'
  setBusy(form, true, 'saving')
  try {
    await request('/api/owner/instructors', { method: editing ? 'PATCH' : 'POST', data })
    await loadData()
    state.editingInstructor = null
    state.notice = editing ? 'instructorPasswordSaved' : 'instructorAdded'
    render()
    if (editing) focusRowAction('data-instructor-edit', editing.username)
    else document.querySelector('#instructor-form input[name="name"]')?.focus()
  } catch (error) {
    if (!sessionExpired(error)) setNotice(document.querySelector('#instructor-notice'), errorText(error))
  } finally {
    setBusy(form, false, label)
  }
}

async function ownerAction(button) {
  const { instructorEdit, instructorToggle, instructorDelete } = button.dataset
  const notice = document.querySelector('#admin-notice')
  const previouslyEditing = state.editingInstructor
  button.disabled = true
  try {
    if (button.id === 'refresh-overview') {
      await loadData()
      state.notice = null
    } else if (button.id === 'cancel-instructor-edit') {
      state.editingInstructor = null
    } else if (instructorEdit) {
      state.editingInstructor = state.instructors.find(instructor => instructor.username === instructorEdit)
    } else {
      const instructor = state.instructors.find(item => item.username === (instructorDelete || instructorToggle))
      if (!instructor) return
      if (instructorDelete && !window.confirm(t('deleteInstructorConfirm', { username: instructor.username }))) return
      await request('/api/owner/instructors', {
        method: instructorDelete ? 'DELETE' : 'PATCH',
        data: { username: instructor.username, active: !instructor.active }
      })
      await loadData()
      state.editingInstructor = null
      state.notice = instructorDelete ? 'instructorDeleted' : 'instructorStatusSaved'
    }
    render()
    if (instructorEdit) document.querySelector('#instructor-form input')?.focus()
    else if (previouslyEditing && button.id === 'cancel-instructor-edit') focusRowAction('data-instructor-edit', previouslyEditing.username)
    else if (instructorToggle) focusRowAction('data-instructor-toggle', instructorToggle)
    else if (instructorDelete) main.focus()
    else document.getElementById(button.id)?.focus()
  } catch (error) {
    if (!sessionExpired(error)) setNotice(notice, errorText(error))
  } finally {
    button.disabled = false
  }
}

async function adminAction(button) {
  const { tab, edit, deleteStudent, remove, subjectAvailability, deleteSubject, resetDevice, changePassword, editPrices } = button.dataset
  const notice = document.querySelector('#admin-notice')
  const editing = state.editing
  const passwordStudent = state.passwordStudent
  const pricingSubject = state.pricingSubject
  button.disabled = true
  try {
    if (tab) {
      if (tab === state.tab) return
      const previous = state.tab
      state.tab = tab
      try {
        await loadData()
      } catch (error) {
        state.tab = previous
        throw error
      }
      state.editing = null
      state.passwordStudent = null
      state.newCredentials = null
      state.pricingSubject = null
      state.editingInstructor = null
      state.notice = null
    } else if (editPrices) {
      state.pricingSubject = state.subjects.find(subject => subject.id === Number(editPrices))
      state.notice = null
    } else if (button.id === 'cancel-price-edit') {
      state.pricingSubject = null
    } else if (edit || changePassword) {
      const student = state.students.find(student => student.username === (edit || changePassword))
      state.editing = edit ? student : null
      state.passwordStudent = changePassword ? student : null
      state.newCredentials = null
      state.notice = null
    } else if (button.id === 'cancel-edit') {
      state.editing = null
      state.passwordStudent = null
    } else if (resetDevice) {
      if (!window.confirm(t('resetDeviceConfirm', { username: resetDevice }))) return
      await request('/api/students/device-reset', { method: 'POST', data: { username: resetDevice } })
      state.students = state.students.map(student => student.username === resetDevice ? { ...student, device: null } : student)
      state.deviceAlerts = state.deviceAlerts.filter(alert => alert.username !== resetDevice)
      state.editing = null
      state.notice = 'deviceReset'
    } else if (deleteStudent) {
      const student = state.students.find(item => item.username === deleteStudent)
      if (!student || !window.confirm(t('deleteStudentConfirm', { name: student.name }))) return
      await request('/api/students', { method: 'DELETE', data: { username: deleteStudent } })
      state.students = state.students.filter(item => item.username !== deleteStudent)
      state.deviceAlerts = state.deviceAlerts.filter(alert => alert.username !== deleteStudent)
      if (state.editing?.username === deleteStudent) state.editing = null
      if (state.passwordStudent?.username === deleteStudent) state.passwordStudent = null
      if (state.newCredentials?.username === deleteStudent) state.newCredentials = null
      state.notice = 'studentDeleted'
    } else if (deleteSubject) {
      const subject = state.subjects.find(subject => subject.id === Number(deleteSubject))
      if (!subject || !window.confirm(t('deleteSubjectConfirm', { name: subject.name }))) return
      await request('/api/subjects/' + subject.id, { method: 'DELETE' })
      state.subjects = state.subjects.filter(item => item.id !== subject.id)
      if (state.studentFilters.subject === String(subject.id)) state.studentFilters.subject = ''
      if (state.pricingSubject?.id === subject.id) state.pricingSubject = null
      state.notice = 'subjectDeleted'
    } else if (subjectAvailability) {
      const subject = state.subjects.find(subject => subject.id === Number(subjectAvailability))
      if (!subject || (subject.active && !window.confirm(t('hideSubjectConfirm', { name: subject.name })))) return
      const { subject: updated } = await request('/api/subjects/' + subject.id, { method: 'PATCH', data: { active: !subject.active } })
      state.subjects = state.subjects.map(item => item.id === updated.id ? { ...item, ...updated } : item)
      state.notice = subject.active ? 'subjectHidden' : 'subjectRestored'
    } else if (remove) {
      const lecture = state.lectures.find(item => String(item.id) === remove)
      if (!lecture || !window.confirm(t('removeConfirm', { title: lecture.title }))) return
      await request('/api/lectures/' + encodeURIComponent(remove), { method: 'DELETE' })
      state.lectures = state.lectures.filter(item => item.id !== lecture.id)
      pendingHandouts.delete(remove)
      state.notice = 'removed'
    }
    render()
    if (edit) document.querySelector('#approval-form input[type="checkbox"]')?.focus()
    if (changePassword) document.querySelector('#student-password-form input')?.focus()
    if (editPrices) document.querySelector('#subject-form input')?.focus()
    if (tab) document.querySelector('[data-tab="' + tab + '"]')?.focus()
    if (button.id === 'cancel-edit') {
      if (editing) focusRowAction('data-edit', editing.username)
      if (passwordStudent) focusRowAction('data-change-password', passwordStudent.username)
    }
    if (button.id === 'cancel-price-edit' && pricingSubject) focusRowAction('data-edit-prices', pricingSubject.id)
    if (resetDevice) focusRowAction('data-edit', resetDevice)
    if (subjectAvailability) focusRowAction('data-subject-availability', subjectAvailability)
    if (deleteSubject || deleteStudent || remove) main.focus()
  } catch (error) {
    if (!sessionExpired(error)) setNotice(notice, errorText(error))
  } finally {
    button.disabled = false
  }
}

const adminForms = {
  'upload-form': upload,
  'lecture-section-form': addLectureSection,
  'approval-form': approve,
  'student-password-form': changeStudentPassword,
  'subject-form': saveSubject,
  'pricing-introduction-form': saveIntroduction,
  'instructor-form': saveInstructor
}

let adminPending = false
let adminActionVersion = 0
async function runAdminAction(action, control) {
  if (adminPending || signOut.disabled) return
  adminPending = true
  adminActionVersion++
  const tabs = [...main.querySelectorAll('.tabs button')].filter(button => button !== control && !button.disabled)
  for (const tab of tabs) tab.disabled = true
  signOut.disabled = true
  try {
    await action(control)
  } finally {
    for (const tab of tabs) tab.disabled = false
    signOut.disabled = false
    adminPending = false
  }
}

main.addEventListener('invalid', event => {
  const field = event.target
  field.setCustomValidity(t(priceOptions.includes(field.name) && field.validity.patternMismatch ? 'invalidPrice' : 'invalidField'))
}, true)

main.addEventListener('input', event => {
  event.target.setCustomValidity?.('')
})

main.addEventListener('change', event => {
  const input = event.target
  input.setCustomValidity?.('')
  if (input.name === 'subjectId' && input.form?.elements.sectionId) {
    updateSectionSelect(input.form)
    if (input.form.id === 'upload-form') document.querySelector('#lecture-section-form').elements.subjectId.value = input.value
  }
  if (input.closest('#student-filters')) {
    state.studentFilters[input.name] = input.value
    const students = filteredStudents()
    document.querySelector('#student-results').innerHTML = studentResults(students)
    document.querySelector('#student-filter-status').textContent = t('matchingStudents', { count: arabicNumber.format(students.length) })
  }
  if (input.name === 'video' && input.type === 'file') {
    input.previousElementSibling.textContent = input.files[0]?.name ?? t('selectVideo')
  }
})

main.addEventListener('paste', pasteStudentCredentials)

main.addEventListener('submit', event => {
  const form = event.target
  event.preventDefault()
  if (form.id === 'login-form' && !form.querySelector('[type="submit"]').disabled) {
    login(form)
    return
  }
  if (form.dataset.addHandouts && state.session?.user?.role === 'admin') {
    runAdminAction(() => addHandouts(form.dataset.addHandouts, [...form.elements.handouts.files]), form)
    return
  }
  const action = form.dataset.moveLecture ? moveLecture : adminForms[form.id]
  if (action && state.session?.user?.role === 'admin') runAdminAction(action, form)
})

main.addEventListener('click', event => {
  const button = event.target.closest('button')
  if (!button) return
  if (button.id === 'password-toggle') {
    const password = document.querySelector('#login-password')
    const show = password.type === 'password'
    password.type = show ? 'text' : 'password'
    button.setAttribute('aria-label', t(show ? 'hidePassword' : 'showPassword'))
    button.textContent = t(show ? 'hide' : 'show')
  } else if (button.id === 'copy-credentials') {
    copyCredentials()
  } else if (button.id === 'retry') {
    initialize()
  } else if (button.id === 'fullscreen-player') {
    toggleFullscreen(document.querySelector('#player-dialog'))
  } else if (button.id === 'close-player') {
    document.querySelector('#player-dialog').close()
  } else if (button.id === 'next-lecture' && !button.hidden) {
    const dialog = button.closest('dialog')
    const lecture = nextLecture(dialog)
    if (lecture) playLecture(dialog, lecture)
    else updateNextLecture(dialog)
  } else if (button.dataset.markWatched && state.session?.user?.role === 'student') {
    markLectureWatched(button)
  } else if (state.session?.user?.role === 'admin' && button.matches('[data-retry-handout], [data-delete-handout]')) {
    runAdminAction(manageHandout, button)
  } else if (button.dataset.play && !adminPending) {
    openPlayer(button.dataset.play)
  } else if (ownerPath && state.session?.user?.owner &&
      button.matches('#refresh-overview, #cancel-instructor-edit, [data-instructor-edit], [data-instructor-toggle], [data-instructor-delete]')) {
    runAdminAction(ownerAction, button)
  } else if (state.session?.user?.role === 'admin' && button.matches('[data-tab], [data-edit], [data-delete-student], [data-remove], [data-subject-availability], [data-delete-subject], [data-reset-device], [data-change-password], [data-edit-prices], #cancel-edit, #cancel-price-edit')) {
    runAdminAction(adminAction, button)
  }
})

signOut.addEventListener('click', async () => {
  signOut.disabled = true
  try {
    await request('/api/logout', { method: 'POST' })
    location.assign(dashboardPath)
  } catch (error) {
    if (!sessionExpired(error)) window.alert(errorText(error))
  } finally {
    signOut.disabled = false
  }
})

let refreshingSession = false
async function refreshSession() {
  const session = state.session
  if (!session?.user || document.hidden || refreshingSession || adminPending || signOut.disabled) return
  refreshingSession = true
  const actionVersion = adminActionVersion
  try {
    if (session.user.role === 'admin') {
      const { alerts } = await request('/api/device-alerts')
      if (state.session !== session || adminActionVersion !== actionVersion ||
          JSON.stringify(alerts) === JSON.stringify(state.deviceAlerts)) return
      state.deviceAlerts = alerts
      renderDeviceAlerts()
      return
    }
    const current = await request('/api/session')
    if (state.session !== session) return
    if (current.csrfToken !== session.csrfToken || !sessionMatchesPage(current.user)) {
      returnToLogin(t('sessionEnded'))
      return
    }
    if (JSON.stringify(current.user.subjects) === JSON.stringify(session.user.subjects)) return
    const { lectures, sections = [] } = await request('/api/lectures')
    if (state.session !== session || signOut.disabled) return
    state.session = current
    state.sections = sections
    const localProgress = new Map(state.lectures.map(lecture => [lecture.id, lecture.progress]))
    state.lectures = lectures.map(lecture => {
      const local = localProgress.get(lecture.id)
      return local?.revision > (lecture.progress?.revision ?? 0) ? { ...lecture, progress: local } : lecture
    })
    const library = document.querySelector('#library-content')
    const player = document.querySelector('#player-dialog')
    if (!library) return
    const restoreFocus = library.contains(document.activeElement)
    if (player.open && !lectures.some(lecture => String(lecture.id) === player.dataset.lectureId)) player.close()
    updateNextLecture(player)
    library.innerHTML = studentLibraryContents(current.user)
    if (restoreFocus || (!player.open && document.activeElement === document.body)) main.focus({ preventScroll: true })
  } catch (error) {
    // A temporary network error is retried on the next check.
    if (state.session === session && !adminPending && !signOut.disabled) sessionExpired(error)
  } finally {
    refreshingSession = false
  }
}

setInterval(refreshSession, 5000)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) savePlayerProgress({ keepalive: true })
  else refreshSession()
})
window.addEventListener('pagehide', () => savePlayerProgress({ keepalive: true }))

initialize()
