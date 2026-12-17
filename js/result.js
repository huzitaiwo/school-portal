/* =========================================================
   SchoolPortal – Student result page
   PROTOTYPE: uses sample data below. The shape of RESULTS mirrors what a
   Firestore query would return, so fetchResult() is the only thing to swap
   when Firebase is added. Real access control must be enforced by
   Firebase security rules, never by this front-end code.
   ========================================================= */
(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  /* ---------- Sample data (replace with Firebase) ---------- */
  const STUDENT = {
    name: "Sample Student",
    reg: "SP/0000/000",
    className: "[Class]",
  };

  const RESULTS = {
    "2025/2026": {
      "First Term": {
        published: true,
        classSize: 32,
        position: 4,
        teacherComment:
          "A diligent and respectful student. Keep up the consistent effort.",
        principalComment: "A commendable performance. Well done.",
        nextTerm: "Next term begins: [date]",
        subjects: [
          ["Mathematics", 17, 16, 48],
          ["English Language", 15, 16, 45],
          ["Basic Science", 18, 17, 50],
          ["Social Studies", 14, 15, 42],
          ["Computer Studies", 19, 18, 54],
          ["Civic Education", 16, 15, 44],
          ["Fine Arts", 17, 18, 47],
          ["Physical Education", 18, 19, 51],
        ],
      },
      "Second Term": {
        published: true,
        classSize: 32,
        position: 3,
        teacherComment:
          "Clear improvement this term, especially in the sciences.",
        principalComment: "Keep aiming higher. Excellent progress.",
        nextTerm: "Next term begins: [date]",
        subjects: [
          ["Mathematics", 18, 17, 52],
          ["English Language", 16, 17, 47],
          ["Basic Science", 19, 18, 54],
          ["Social Studies", 15, 16, 44],
          ["Computer Studies", 19, 19, 56],
          ["Civic Education", 17, 16, 46],
          ["Fine Arts", 18, 18, 49],
          ["Physical Education", 19, 19, 53],
        ],
      },
      "Third Term": { published: false },
    },
    "2024/2025": {
      "Third Term": {
        published: true,
        classSize: 30,
        position: 6,
        teacherComment:
          "A steady year. Continue to build confidence in class discussions.",
        principalComment: "Satisfactory. Well done.",
        nextTerm: "Next session begins: [date]",
        subjects: [
          ["Mathematics", 14, 15, 40],
          ["English Language", 15, 14, 41],
          ["Basic Science", 16, 15, 44],
          ["Social Studies", 13, 14, 38],
          ["Computer Studies", 17, 16, 46],
          ["Civic Education", 15, 15, 40],
          ["Fine Arts", 16, 17, 43],
          ["Physical Education", 17, 17, 45],
        ],
      },
    },
  };

  /* ---------- Grading (confirm with the school) ---------- */
  const grade = (s) =>
    s >= 70
      ? "A"
      : s >= 60
        ? "B"
        : s >= 50
          ? "C"
          : s >= 45
            ? "D"
            : s >= 40
              ? "E"
              : "F";
  const remark = (g) =>
    ({
      A: "Excellent",
      B: "Very good",
      C: "Good",
      D: "Fair",
      E: "Pass",
      F: "Fail",
    })[g];
  const ordinal = (n) => {
    const s = ["th", "st", "nd", "rd"],
      v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  };

  /* ---------- Elements ---------- */
  const sessionEl = $("session"),
    termEl = $("term"),
    form = $("filterForm"),
    viewBtn = $("viewBtn");
  const states = {
    idle: $("stateIdle"),
    empty: $("stateEmpty"),
    error: $("stateError"),
    loading: $("stateLoading"),
    sheet: $("sheet"),
  };

  const showOnly = (name) =>
    Object.entries(states).forEach(([k, el]) => (el.hidden = k !== name));

  /* ---------- Populate selects ---------- */
  const sessions = Object.keys(RESULTS).sort().reverse();
  sessions.forEach((s) => sessionEl.add(new Option(s, s)));

  sessionEl.addEventListener("change", () => {
    termEl.length = 1;
    const sess = sessionEl.value;
    if (!sess) {
      termEl.disabled = true;
      return;
    }
    Object.keys(RESULTS[sess]).forEach((t) => termEl.add(new Option(t, t)));
    termEl.disabled = false;
  });

  /* ---------- Data access (swap for Firebase later) ---------- */
  const fetchResult = (session, term) =>
    new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          resolve(RESULTS[session]?.[term] || null);
        } catch (e) {
          reject(e);
        }
      }, 700);
    });

  /* ---------- Render ---------- */
  const text = (id, value) => {
    $(id).textContent = value;
  };

  const render = (session, term, r) => {
    const body = $("resultBody");
    body.textContent = "";

    let grand = 0;
    r.subjects.forEach(([name, ca1, ca2, exam]) => {
      const total = ca1 + ca2 + exam;
      grand += total;
      const g = grade(total);
      const tr = document.createElement("tr");

      const th = document.createElement("th");
      th.scope = "row";
      th.textContent = name;
      tr.appendChild(th);

      [ca1, ca2, exam].forEach((v) => {
        const td = document.createElement("td");
        td.className = "num";
        td.textContent = v;
        tr.appendChild(td);
      });

      const tdTotal = document.createElement("td");
      tdTotal.className = "num total";
      tdTotal.textContent = total;
      tr.appendChild(tdTotal);

      const tdGrade = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = `grade grade--${g}`;
      badge.textContent = g;
      tdGrade.appendChild(badge);
      tr.appendChild(tdGrade);

      const tdRemark = document.createElement("td");
      tdRemark.textContent = remark(g);
      tr.appendChild(tdRemark);

      body.appendChild(tr);
    });

    const max = r.subjects.length * 100;
    const avg = grand / r.subjects.length;

    text("sheetPeriod", `${term}, ${session} Session`);
    text("iName", STUDENT.name);
    text("iReg", STUDENT.reg);
    text("iClass", STUDENT.className);
    text("iSize", r.classSize);
    text("sTotal", `${grand} / ${max}`);
    text("sAvg", `${avg.toFixed(1)}%`);
    text("sPos", `${ordinal(r.position)} of ${r.classSize}`);
    text("sGrade", grade(avg));
    text("cTeacher", r.teacherComment);
    text("cPrincipal", r.principalComment);
    text("nextTerm", r.nextTerm);
  };

  /* ---------- Load result ---------- */
  let last = null;

  const load = async (session, term) => {
    last = [session, term];
    showOnly("loading");
    viewBtn.classList.add("is-loading");
    viewBtn.disabled = true;

    try {
      const r = await fetchResult(session, term);
      if (!r || !r.published) {
        $("emptyText").textContent = r
          ? `The ${term} result for ${session} has not been published yet. Please check back later or contact the school.`
          : "No result was found for this selection.";
        showOnly("empty");
      } else {
        render(session, term, r);
        showOnly("sheet");
        $("sheet").scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } catch (err) {
      console.error(err);
      showOnly("error");
    } finally {
      viewBtn.classList.remove("is-loading");
      viewBtn.disabled = false;
    }
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    [sessionEl, termEl].forEach((el) =>
      el.closest(".field").classList.remove("has-error"),
    );
    if (!sessionEl.value) {
      sessionEl.focus();
      return;
    }
    if (!termEl.value) {
      termEl.focus();
      return;
    }
    load(sessionEl.value, termEl.value);
  });

  $("retryBtn").addEventListener("click", () => last && load(...last));

  /* ---------- Print / download ---------- */
  const printSheet = () => {
    const original = document.title;
    document.title =
      `Result - ${STUDENT.name} - ${termEl.value} ${sessionEl.value}`.replace(
        /\//g,
        "-",
      );
    window.print();
    setTimeout(() => (document.title = original), 500);
  };
  $("printBtn").addEventListener("click", printSheet);
  $("downloadBtn").addEventListener("click", printSheet); // choose "Save as PDF" in the print dialog

  text("barName", STUDENT.name);
  showOnly("idle");
})();
