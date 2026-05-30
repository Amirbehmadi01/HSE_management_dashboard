/* ========= Helpers ========= */
const displayArea = document.getElementById("display-area");
const pageTitleEl = document.getElementById("page-title");
const breadcrumbEl = document.getElementById("breadcrumb");

function setHeader(title, breadcrumb) {
  pageTitleEl.textContent = title;
  breadcrumbEl.textContent = breadcrumb;
}

function reqStar(isReq) {
  return isReq ? `<span class="req">*</span>` : "";
}

function inputField({ label, req=false, value="", placeholder="", type="text", auto=false, readonly=false }) {
  const cls = auto ? "auto" : "";
  const ro = readonly ? "readonly" : "";
  const roAttr = readonly ? "readonly" : "";
  const ph = placeholder ? `placeholder="${escapeHtmlAttr(placeholder)}"` : "";
  const val = value ? `value="${escapeHtmlAttr(value)}"` : "";
  return `
    <div class="field">
      <label>${escapeHtml(label)} ${reqStar(req)}</label>
      <input type="${type}" class="${cls} ${ro}" ${val} ${ph} ${roAttr} />
    </div>
  `;
}

function textareaField({ label, req=false, placeholder="", auto=false, readonly=false, value="" }) {
  const cls = auto ? "auto" : "";
  const roAttr = readonly ? "readonly" : "";
  return `
    <div class="field full">
      <label>${escapeHtml(label)} ${reqStar(req)}</label>
      <textarea class="${cls}" ${roAttr} placeholder="${escapeHtmlAttr(placeholder)}">${escapeHtml(value)}</textarea>
    </div>
  `;
}

function selectField({ label, req=false, options=[], placeholderOption="انتخاب کنید..." }) {
  const opts = [
    `<option value="">${escapeHtml(placeholderOption)}</option>`,
    ...options.map(o => `<option>${escapeHtml(o)}</option>`)
  ].join("");
  return `
    <div class="field">
      <label>${escapeHtml(label)} ${reqStar(req)}</label>
      <div class="select-wrap">
        <select>${opts}</select>
      </div>
    </div>
  `;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
}
function escapeHtmlAttr(s){ return escapeHtml(s).replace(/\n/g, " "); }

function actionsHTML(primaryText="ثبت", secondaryText="پاک کردن") {
  return `
    <div class="actions">
      <button type="button" class="btn btn-primary" data-action="save">${escapeHtml(primaryText)}</button>
      <button type="button" class="btn btn-ghost" data-action="clear">${escapeHtml(secondaryText)}</button>
    </div>
  `;
}

function bindFormActions() {
  document.querySelectorAll("[data-action='save']").forEach(btn => {
    btn.addEventListener("click", () => alert("این بخش نمایشی است. (ذخیره‌سازی پیاده‌سازی نشده)"));
  });
  document.querySelectorAll("[data-action='clear']").forEach(btn => {
    btn.addEventListener("click", () => {
      const form = btn.closest(".block")?.querySelector("form");
      if (form) form.reset();
    });
  });

  // NCR plus button (demo)
  document.querySelectorAll("[data-action='ncr-plus']").forEach(btn => {
    btn.addEventListener("click", () => alert("این دکمه فقط نمایشی است (افزودن ردیف عدم انطباق)."));
  });
}

/* ========= Sidebar open/close ========= */
/* Parent menus */
document.querySelectorAll("[data-toggle]").forEach(btn => {
  btn.addEventListener("click", () => {
    const id = btn.dataset.toggle;
    const panel = document.getElementById(id);
    if (!panel) return;
    panel.classList.toggle("open");
  });
});

/* Page clicks */
document.querySelectorAll("[data-page]").forEach(btn => {
  btn.addEventListener("click", () => loadPage(btn.dataset.page));
});

function setActiveNav(pageKey) {
  document.querySelectorAll(".nav-item").forEach(i => i.classList.remove("active"));
  const active = document.querySelector(`.nav-item[data-page="${CSS.escape(pageKey)}"]`);
  if (active) active.classList.add("active");
}

/* ========= Pages ========= */
const pages = {
  /* Basic */
  "hse-basic": {
    title: "اطلاعات پایه",
    breadcrumb: "خانه / ایمنی و بهداشت / اطلاعات پایه",
    render: renderHseBasic
  },

  /* Permit */
  "permit-create": {
    title: "ثبت درخواست صدور پرمیت",
    breadcrumb: "خانه / ایمنی و بهداشت / فهرست / درخواست صدور پرمیت / ثبت درخواست",
    render: renderPermitCreate
  },
  "permit-list": {
    title: "مشاهده درخواست ها",
    breadcrumb: "خانه / ایمنی و بهداشت / فهرست / درخواست صدور پرمیت / مشاهده درخواست ها",
    render: renderPermitList
  },

  /* Stop work */
  "stopwork-create": {
    title: "توقف کار",
    breadcrumb: "خانه / ایمنی و بهداشت / فهرست / توقف کار / توقف کار",
    render: renderStopworkCreate
  },
  "stopwork-list": {
    title: "مشاهده کار های متوقف شده",
    breadcrumb: "خانه / ایمنی و بهداشت / فهرست / توقف کار / مشاهده کارهای متوقف شده",
    render: renderStopworkList
  },

  /* Reports */
  "report-create": {
    title: "ثبت گزارش جدید",
    breadcrumb: "خانه / ایمنی و بهداشت / فهرست / گزارشات / ثبت گزارش جدید",
    render: renderReportCreate
  },
  "report-list": {
    title: "مشاهده گزارشات",
    breadcrumb: "خانه / ایمنی و بهداشت / فهرست / گزارشات / مشاهده گزارشات",
    render: renderReportList
  },

  /* Warning */
  "warning-create": {
    title: "ثبت اخطار جدید",
    breadcrumb: "خانه / ایمنی و بهداشت / فهرست / اخطار به پرسنل / ثبت اخطار جدید",
    render: renderWarningCreate
  },
  "warning-list": {
    title: "مشاهده تمام اخطار ها",
    breadcrumb: "خانه / ایمنی و بهداشت / فهرست / اخطار به پرسنل / مشاهده تمام اخطارها",
    render: renderWarningList
  },

  /* Checklists */
  "checklift": {
    title: "چک لیست بالابر",
    breadcrumb: "خانه / ایمنی و بهداشت / فهرست / چک لیست های ایمنی / تکمیل چکلیست جدید / بالابر",
    render: () => renderChecklistEquipment("بالابر")
  },
  "checkpanel": {
    title: "چک لیست تابلو برق",
    breadcrumb: "خانه / ایمنی و بهداشت / فهرست / چک لیست های ایمنی / تکمیل چکلیست جدید / تابلو برق",
    render: () => renderChecklistEquipment("تابلو برق")
  },
  "checklist-list": {
    title: "مشاهده چکلیست ها",
    breadcrumb: "خانه / ایمنی و بهداشت / فهرست / چک لیست های ایمنی / مشاهده چکلیست ها",
    render: renderChecklistList
  },

  /* NCR */
  "ncr-create": {
    title: "ثبت عدم انطباق جدید",
    breadcrumb: "خانه / ایمنی و بهداشت / فهرست / عدم انطباق ها / ثبت عدم انطباق جدید",
    render: renderNcrCreate
  },
  "ncr-list": {
    title: "مشاهده عدم انطباق ها",
    breadcrumb: "خانه / ایمنی و بهداشت / فهرست / عدم انطباق ها / مشاهده عدم انطباق ها",
    render: renderNcrList
  },

  /* Simple demo pages */
  "finance": {
    title: "مالی",
    breadcrumb: "خانه / مالی",
    render: () => renderSimple("مالی", "این بخش فقط برای نمایش ساختار منو است.")
  },
  "warehouse": {
    title: "انبار",
    breadcrumb: "خانه / انبار",
    render: () => renderSimple("انبار", "این بخش فقط برای نمایش ساختار منو است.")
  }
};

function loadPage(pageKey) {
  const page = pages[pageKey];
  if (!page) return;

  setHeader(page.title, page.breadcrumb);
  displayArea.innerHTML = page.render();
  setActiveNav(pageKey);
  bindFormActions();
}

/* ========= Renderers ========= */
function renderSimple(title, text) {
  return `
    <div class="block">
      <div class="block-head">
        <h2>${escapeHtml(title)}</h2>
        <p>${escapeHtml(text)}</p>
      </div>
    </div>
  `;
}

function renderHseBasic() {
  return `
    <div class="block">
      <div class="block-head">
        <h2>اطلاعات پایه</h2>
        <p>در اینجا اطلاعات پایه نمایش داده خواهد شد. شامل مشخصات کامل پرسنل(نام و نام خانوادگی، واحد، کد پرسنلی و ... )، نام واحد ها، نام تجهیزات و دستگاه ها و لوکیشن آنها ، گروه نفرات واحد ایمنی و بهداشت، ابنیه، نت ، موجودی لوازم حفاظت فردی،گروه سرپرست ها</p>
      </div>
    </div>
  `;
}

/* ---- Permit Create ---- */
function renderPermitCreate() {
  return `
    <div class="block">
      <div class="block-head">
        <h2>ثبت درخواست صدور پرمیت</h2>
        <p>فرم نمایشی (بدون منطق ذخیره‌سازی). فیلدهای الزامی با * مشخص شده‌اند.</p>
      </div>

      <form>
        <div class="form-grid">
          ${inputField({
            label:"شماره پرمیت",
            placeholder:"بعد از ثبت، خودکار پر خواهد شد",
            auto:true,
            readonly:true
          })}

          ${selectField({
            label:"نوع پرمیت",
            req:true,
            options:["پرمیت کار در ارتفاع","پرمیت بار برداری"],
            placeholderOption:"انتخاب نوع پرمیت"
          })}

          ${inputField({ label:"تعداد پرسنل", type:"number", placeholder:"مثلاً 3" })}

          ${inputField({ label:"تجهیزات مورد استفاده", req:true, placeholder:"مثلاً جرثقیل، هارنس..." })}

          ${inputField({ label:"تاریخ و ساعت شروع فعالیت", req:true, placeholder:"مثلاً 1405/02/11 _ 07:00" })}
          ${inputField({ label:"تاریخ و ساعت اتمام فعالیت", req:true, placeholder:"مثلاً 1405/02/11 _ 17:00" })}

          ${inputField({
            label:"تاریخ و ساعت ثبت درخواست",
            placeholder:"بعد از ثبت، خودکار پر خواهد شد",
            auto:true,
            readonly:true
          })}

          ${selectField({
            label:"محل انجام فعالیت",
            req:true,
            options:["کلور","مردان","فرامهر"],
            placeholderOption:"انتخاب محل"
          })}

          ${selectField({
            label:"واحد مجری",
            req:true,
            options:["توسعه و عمران","تاسیسات"],
            placeholderOption:"انتخاب واحد مجری"
          })}

          ${selectField({
            label:"واحد درخواست دهنده",
            req:true,
            options:["توسعه و عمران","تولید1","تولید 2"],
            placeholderOption:"انتخاب واحد درخواست دهنده"
          })}

          ${selectField({
            label:"نام فرد درخواست کننده",
            req:true,
            options:["علی احمدی","سیروس سعید"],
            placeholderOption:"انتخاب درخواست کننده"
          })}

          ${textareaField({
            label:"توضیحات",
            req:true,
            placeholder:"شرح فعالیت و نکات ایمنی مورد نیاز..."
          })}
        </div>

        ${actionsHTML("ثبت درخواست", "پاک کردن")}
      </form>
    </div>
  `;
}

/* ---- Permit List ---- */
function renderPermitList() {
  const rows = [
    ["1000","باربرداری","توسعه و عمران","کلور","1405/02/10 _ 10:00","1405/02/11 _ 07:00","1405/02/11 _ 17:00","ثبت موقت","فعالیت جرثقیل در ساختمان اداری","علی احمدی"],
    ["1001","کار در ارتفاع","توسعه و عمران","مردان","1405/01/15 _ 11:00","1405/01/15 _ 12:00","1405/01/15 _ 14:45","خاتمه یافته","نما کاری در انبار مردان","سیروس سعید"],
    ["1002","کار در ارتفاع","توسعه و عمران","کلور","1405/02/05 _ 11:00","1405/02/15 _ 12:00","1405/03/15 _ 14:45","جاری","سیم کشی انبار مردان در ارتفاع","سیروس سعید"],
    ["1005","باربرداری","توسعه و عمران","کلور","1405/02/20 _ 10:00","1405/02/21 _ 07:00","1405/03/11 _ 17:00","متوقف شده","فعالیت جرثقیل در تولید 3","علی احمدی"]
  ];

  const tableRows = rows.map(r => `
    <tr>
      <td>${escapeHtml(r[0])}</td>
      <td>${escapeHtml(r[1])}</td>
      <td>${escapeHtml(r[2])}</td>
      <td>${escapeHtml(r[3])}</td>
      <td>${escapeHtml(r[4])}</td>
      <td>${escapeHtml(r[5])}</td>
      <td>${escapeHtml(r[6])}</td>
      <td>${escapeHtml(r[7])}</td>
      <td>${escapeHtml(r[8])}</td>
      <td>${escapeHtml(r[9])}</td>
    </tr>
  `).join("");

  return `
    <div class="block">
      <div class="block-head">
        <h2>مشاهده درخواست ها</h2>
        <p>لیست نمونه درخواست‌های پرمیت</p>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>شماره پرمیت</th>
              <th>نوع پرمیت</th>
              <th>واحد مجری</th>
              <th>محل انجام فعالیت</th>
              <th>تاریخ  و ساعت ثبت درخواست</th>
              <th>تاریخ و ساعت شروع فعالیت</th>
              <th>تاریخ و ساعت اتمام فعالیت</th>
              <th>وضعیت</th>
              <th>توضیحات</th>
              <th>درخواست کننده</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/* ---- Stop Work Create ---- */
function renderStopworkCreate() {
  return `
    <div class="block">
      <div class="block-head">
        <h2>توقف کار</h2>
        <p>فرم نمایشی توقف کار</p>
      </div>

      <form>
        <div class="form-grid">
          ${inputField({label:"شماره فرم", placeholder:"", auto:true, readonly:true, value:"(خودکار)"})}

          ${inputField({label:"فعالیت متوقف شده", req:true, placeholder:"مثلاً باربرداری با جرثقیل"})}

          ${selectField({label:"واحد مجری", req:true, options:["توسعه و عمران","تاسیسات"]})}

          ${inputField({label:"ساعت و تاریخ توقف کار", req:true, placeholder:"1405/02/20 _ 10:00"})}

          ${inputField({label:"ساعت و تاریخ ثبت فرم", placeholder:"بعد از ثبت، خودکار پر خواهد شد", auto:true, readonly:true})}

          ${selectField({
            label:"علت توقف فعالیت",
            req:true,
            options:["عدم رعایت الزامات","عدم استفاده از لوازم حفاظت فردی"]
          })}

          ${inputField({label:"شماره فرم پرمیت", placeholder:"مثلاً 1005"})}

          ${selectField({label:"تکمیل کننده فرم", req:true, options:["امیر بهمدی","بهنوش هنری"]})}

          ${textareaField({label:"شرح دقیق علت توقف", req:true, placeholder:"شرح دقیق علت توقف..."})}
          ${textareaField({label:"شرح اقدامات لازم جهت ادامه فعالیت", req:true, placeholder:"اقدامات لازم برای ادامه..."})}

          ${inputField({label:"تاریخ و ساعت شروع مجدد فعالیت", placeholder:"در صورت وجود"})}
        </div>

        ${actionsHTML("ثبت توقف کار", "پاک کردن")}
      </form>
    </div>
  `;
}

/* ---- Stop Work List ---- */
function renderStopworkList() {
  return `
    <div class="block">
      <div class="block-head">
        <h2>مشاهده کار های متوقف شده</h2>
        <p>لیست نمونه</p>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>شماره</th>
              <th>نام فعالیت</th>
              <th>واحد مجری</th>
              <th>ساعت و تاریخ توقف فعالیت</th>
              <th>ساعت و تاریخ ثبت فرم</th>
              <th>علت توقف</th>
              <th>شماره فرم پرمیت</th>
              <th>شرح علت توقف</th>
              <th>شرح اقدامات</th>
              <th>تکمیل کننده</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1000</td>
              <td>باربرداری</td>
              <td>توسعه و عمران</td>
              <td>1405/02/20 _ 10:00</td>
              <td>1405/02/20 _ 10:30</td>
              <td>جرثقیل بدون ریگر</td>
              <td>1005</td>
              <td>فعالیت جرثقیل در تولید 3 متوقف شد</td>
              <td>حضور ریگر در محل</td>
              <td>امیر بهمدی</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/* ---- Report Create ---- */
function renderReportCreate() {
  return `
    <div class="block">
      <div class="block-head">
        <h2>ثبت گزارش جدید</h2>
        <p>فرم نمایشی گزارش حادثه/شبه حادثه</p>
      </div>

      <form>
        <div class="form-grid">
          ${inputField({label:"شماره گزارش", auto:true, readonly:true, value:"(خودکار)"})}

          ${selectField({label:"نوع گزارش", req:true, options:["حادثه","شبه حادثه"]})}

          ${selectField({label:"نوع حادثه", req:true, options:["مالی","جانی"]})}

          ${inputField({label:"تاریخ و ساعت وقوع", req:true, placeholder:"1405/03/07 _ 10:00"})}

          ${inputField({label:"تاریخ و ساعت ثبت فرم", auto:true, readonly:true, placeholder:"بعد از ثبت، خودکار پر خواهد شد"})}

          ${selectField({label:"محل وقوع", req:true, options:["تولید1","تولید2"]})}

          ${selectField({
            label:"فرد آسیب دیده",
            req:true,
            options:["کارگر 1 – کد 02801000","کارگر 2 – کد 02802000"]
          })}

          ${inputField({label:"اندام آسیب دیده", req:true, placeholder:"مثلاً دست راست"})}

          ${selectField({
            label:"دستگاه آسیب دیده",
            req:false,
            options:["دستگاه تزریق پلاستیک","دستگاه ترموفرمینگ"]
          })}

          ${inputField({label:"لوازم حفاظت فردی فرد حین حادثه", req:true, placeholder:"مثلاً دستکش، عینک..."})}

          ${selectField({label:"آیا حادثه سابقه تکرار دارد", req:false, options:["بله","خیر"]})}

          ${inputField({label:"علت وقوع", req:true, placeholder:"مثلاً عدم رعایت دستورالعمل..."})}

          ${selectField({label:"ایا اموزش های لازم ارائه شده است", req:false, options:["بله","خیر"]})}

          ${inputField({label:"تاریخ آموزش", placeholder:"در صورت وجود"})}

          ${inputField({label:"تعداد روز استعلاجی", type:"number", placeholder:"مثلاً 5"})}

          ${inputField({label:"مجموعه هزینه درمان مصدوم", placeholder:"مثلاً 15,000,000"})}

          ${inputField({label:"شاهد حادثه", req:true, placeholder:"نام شاهد"})}

          ${selectField({label:"تکمیل کننده فرم", req:true, options:["امیر بهمدی","بهنوش هنری"]})}

          ${textareaField({label:"شرح کامل", req:true, placeholder:"شرح کامل حادثه و جزئیات..."})}
        </div>

        ${actionsHTML("ثبت گزارش", "پاک کردن")}
      </form>
    </div>
  `;
}

/* ---- Report List ---- */
function renderReportList() {
  return `
    <div class="block">
      <div class="block-head">
        <h2>مشاهده گزارشات</h2>
        <p>جدول نمونه گزارشات</p>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>شماره</th>
              <th>نوع گزارش</th>
              <th>نوع حادثه</th>
              <th>محل وقوع</th>
              <th>تاریخ و ساعت وقوع</th>
              <th>تاریخ و ساعت ثبت</th>
              <th>نام مصدوم</th>
              <th>نام تجهیزات</th>
              <th>تعداد روز استعلاجی</th>
              <th>تکمیل کننده</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>5000</td>
              <td>حادثه</td>
              <td>جانی</td>
              <td>تولید 1</td>
              <td>1405/03/07 _ 10:00</td>
              <td>1405/03/07 _ 11:00</td>
              <td>کارگر 1</td>
              <td>دستگاه ترموفرمینگ</td>
              <td>5 روز</td>
              <td>امیر بهمدی</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/* ---- Warning Create ---- */
function renderWarningCreate() {
  return `
    <div class="block">
      <div class="block-head">
        <h2>ثبت اخطار جدید</h2>
        <p>فرم نمایشی اخطار</p>
      </div>

      <form>
        <div class="form-grid">
          ${inputField({label:"شماره فرم", placeholder:"بعد از ثبت، خودکار پر خواهد شد", auto:true, readonly:true})}

          ${selectField({label:"نوع قرارداد فرد", req:true, options:["پیمانکار","سازمانی"]})}

          ${inputField({
            label:"واحد فرد",
            req:true,
            placeholder:"اگر سازمانی بودی از موجودیت ها استفاده شود"
          })}

          ${inputField({label:"سرپرست فرد یا واحد مجری", req:true, placeholder:"نام سرپرست"})}

          ${inputField({
            label:"مشخصات فرد",
            req:true,
            placeholder:"اگر سازمانی بودی از موجودیت ها استفاده شود"
          })}

          ${inputField({label:"تاریخ و ساعت مشاهده", req:true, placeholder:"1405/03/17 _ 10:00"})}

          ${inputField({label:"تاریخ و ساعت ثبت", placeholder:"بعد از ثبت، خودکار پر خواهد شد", auto:true, readonly:true})}

          ${selectField({label:"علت اخطار", req:true, options:["عمل ناایمن","عدم رعایت نظم محیط"]})}

          ${selectField({label:"تکمیل کننده فرم", req:true, options:["امیر بهمدی","بهنوش هنری"]})}

          ${selectField({label:"آیا قبلا تکرار شده است", req:true, options:["بله","خیر"]})}

          ${inputField({label:"شماره اخطار قبلی", placeholder:"در صورت وجود"})}

          ${textareaField({label:"شرح کامل", req:true, placeholder:"شرح کامل اخطار..."})}
        </div>

        ${actionsHTML("ثبت اخطار", "پاک کردن")}
      </form>
    </div>
  `;
}

/* ---- Warning List ---- */
function renderWarningList() {
  return `
    <div class="block">
      <div class="block-head">
        <h2>مشاهده تمام اخطار ها</h2>
        <p>جدول نمونه اخطارها</p>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>شماره</th>
              <th>نوع قرارداد</th>
              <th>واحد فرد</th>
              <th>مشخصات فرد</th>
              <th>تاریخ و ساعت مشاهده</th>
              <th>تاریخ و ساعت ثبت</th>
              <th>علت اخطار</th>
              <th>سابقه تکرار</th>
              <th>شرح</th>
              <th>تکمیل کننده</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>6000</td>
              <td>سازمانی</td>
              <td>بسته بندی</td>
              <td>محمد محمدی</td>
              <td>1405/03/17 _ 10:00</td>
              <td>1405/03/17 _ 11:00</td>
              <td>عمل ناایمن</td>
              <td>خیر</td>
              <td>عدم استفاده از دستکش</td>
              <td>امیر بهمدی</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/* ---- Checklists (equipment) ---- */
function renderChecklistEquipment(typeName) {
  const sampleQuestions =
    typeName === "بالابر"
      ? [
          "وضعیت ترمز اضطراری سالم است؟",
          "برچسب ظرفیت مجاز خوانا است؟",
          "گارد حفاظتی و نرده‌ها کامل هستند؟",
          "سیستم هشدار/بوق کار می‌کند؟",
          "نشتی روغن یا ایراد ظاهری وجود ندارد؟"
        ]
      : [
          "درپوش‌ها و کاورها سالم هستند؟",
          "سیم‌کشی مرتب و بدون پارگی است؟",
          "کلید اضطراری/قطع‌کن کار می‌کند؟",
          "برچسب هشدار و شناسنامه تابلو موجود است؟",
          "ارت/اتصال زمین بررسی شده است؟"
        ];

  const rows = sampleQuestions.map((q, idx) => `
    <tr>
      <td>${idx + 1}</td>
      <td>${escapeHtml(q)}</td>
      <td><input type="radio" name="q${idx}" /></td>
      <td><input type="radio" name="q${idx}" /></td>
      <td><input type="radio" name="q${idx}" /></td>
      <td><input type="text" placeholder="توضیحات" /></td>
    </tr>
  `).join("");

  return `
    <div class="block">
      <div class="block-head">
        <h2>تکمیل چک لیست جدید - ${escapeHtml(typeName)}</h2>
        <p>جدول نمایشی چک لیست</p>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th colspan="5">اطلاعات کلی</th>
            </tr>
            <tr>
              <th>نام تجهیز</th>
              <th>محل دقیق</th>
              <th>تاریخ و ساعت تکمیل</th>
              <th>تکمیل کننده</th>
              <th>پیوست تصویر</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><input type="text" placeholder="${escapeHtml(typeName)} شماره 1" /></td>
              <td><input type="text" placeholder="محل دقیق" /></td>
              <td><input type="text" placeholder="1405/03/20 _ 09:30" /></td>
              <td><input type="text" placeholder="امیر بهمدی" /></td>
              <td><input type="text" placeholder="نام فایل/مسیر (نمایشی)" /></td>
            </tr>
          </tbody>

          <thead>
            <tr>
              <th>ردیف</th>
              <th>شرح</th>
              <th>دارد</th>
              <th>ندارد</th>
              <th>عدم کاربرد</th>
              <th>توضیحات</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/* ---- Checklists list ---- */
function renderChecklistList() {
  return `
    <div class="block">
      <div class="block-head">
        <h2>مشاهده چکلیست ها</h2>
        <p>جدول نمونه</p>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>نوع چکلیست</th>
              <th>تاریخ تکمیل</th>
              <th>تکمیل کننده</th>
              <th>مغایرت ها</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>بالابر</td>
              <td>1405/03/20</td>
              <td>امیر بهمدی</td>
              <td>2 مورد</td>
            </tr>
            <tr>
              <td>تابلو برق</td>
              <td>1405/03/18</td>
              <td>بهنوش هنری</td>
              <td>0 مورد</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/* ---- NCR Create ---- */
function renderNcrCreate() {
  return `
    <div class="block">
      <div class="block-head">
        <h2>ثبت عدم انطباق جدید</h2>
        <p>فرم نمایشی - شامل دو بخش بالا و پایین</p>
      </div>

      <div class="split">
        <div class="section">
          <div class="section-title">
            <h3>اطلاعات کلی</h3>
          </div>

          <form>
            <div class="form-grid">
              ${selectField({label:"انتخاب واحد", req:true, options:["ورق کاری","وکیوم","بسته بندی"]})}

              ${inputField({label:"سرپرست واحد", auto:true, readonly:true, value:"(با انتخاب واحد خودکار)"})}

              ${inputField({label:"تاریخ مشاهده", req:true, placeholder:"1405/03/17"})}

              ${inputField({label:"تاریخ ثبت", auto:true, readonly:true, value:"(خودکار)"})}

              ${selectField({label:"تکمیل کننده", req:true, options:["امیر بهمدی","بهنوش هنری"]})}
            </div>
          </form>
        </div>

        <div class="section">
          <div class="section-title">
            <h3>جزئیات عدم انطباق ها</h3>
            <button type="button" class="plus" title="افزودن" data-action="ncr-plus">+</button>
          </div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>نوع عدم انطباق ( شامل ایمنی و اراستگی محیط)(الزامی)</th>
                  <th>شرح (الزامی)</th>
                  <th>محل دقیق مشاهده</th>
                  <th>پیوست تصویر عدم انطباق(الزامی)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <div class="select-wrap">
                      <select>
                        <option value="">انتخاب کنید...</option>
                        <option>ایمنی</option>
                        <option>اراستگی محیط</option>
                      </select>
                    </div>
                  </td>
                  <td><input type="text" placeholder="شرح مورد" /></td>
                  <td><input type="text" placeholder="محل دقیق" /></td>
                  <td><input type="text" placeholder="نام فایل/مسیر (نمایشی)" /></td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="actions">
            <button type="button" class="btn btn-primary" data-action="save">ثبت عدم انطباق</button>
            <button type="button" class="btn btn-ghost" data-action="clear">پاک کردن</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

/* ---- NCR List ---- */
function renderNcrList() {
  return `
    <div class="block">
      <div class="block-head">
        <h2>مشاهده عدم انطباق ها</h2>
        <p>جدول نمونه</p>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>واحد</th>
              <th>نوع عدم انطباق</th>
              <th>شرح</th>
              <th>تاریخ مشاهده</th>
              <th>تاریخ ثبت</th>
              <th>محل مشاهده</th>
              <th>تصویر</th>
              <th>تکمیل کننده</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>بسته بندی</td>
              <td>ایمنی</td>
              <td>عدم استفاده از PPE</td>
              <td>1405/03/17</td>
              <td>1405/03/17</td>
              <td>خط بسته بندی</td>
              <td>(نمایشی)</td>
              <td>امیر بهمدی</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/* ========= Initial page ========= */
loadPage("hse-basic");
