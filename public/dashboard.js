// ====== ELEMENT REFERENCES ======
const toggleFormBtn = document.getElementById("toggleFormBtn");
const reportFormSection = document.getElementById("reportFormSection");
const reportForm = document.getElementById("reportForm");
const formStatus = document.getElementById("formStatus");
const reportsContainer = document.getElementById("reportsContainer");
const greetingEl = document.getElementById("greeting");

const clinicFilter = document.getElementById("clinicFilter");
const usernameFilter = document.getElementById("usernameFilter");
const searchFilter = document.getElementById("searchFilter");
const startDateFilter = document.getElementById("startDate");
const endDateFilter = document.getElementById("endDate");

// ====== STATE ======
let currentPage = 1;
let totalPages = 1;
let fetchTimeout;
let currentUser = {};
let allUsers = [];

// ====== TOGGLE REPORT FORM ======
if (toggleFormBtn && reportFormSection) {
  toggleFormBtn.addEventListener("click", () => {
    const isHidden =
      reportFormSection.style.display === "none" ||
      !reportFormSection.style.display;

    reportFormSection.style.display = isHidden ? "block" : "none";
    toggleFormBtn.textContent = isHidden ? "Zificha Fomu" : "Ongeza Ripoti";
  });
}

// ====== TOGGLE FILTER SECTION ======
const toggleFilterBtn = document.getElementById("toggleFilterBtn");
const filtersContent = document.getElementById("filtersContent");

if (toggleFilterBtn && filtersContent) {
  filtersContent.style.display = "none";
  toggleFilterBtn.textContent = "Onyesha";

  toggleFilterBtn.addEventListener("click", () => {
    const isHidden = filtersContent.style.display === "none";

    filtersContent.style.display = isHidden ? "block" : "none";
    toggleFilterBtn.textContent = isHidden ? "Zificha" : "Onyesha";
  });
}

// ====== GREETING & CURRENT USER ======
async function loadGreeting() {
  try {
    const res = await fetch("/api/user");

    if (!res.ok) {
      throw new Error("Imeshindwa kupata taarifa za mtumiaji.");
    }

    currentUser = await res.json();

    const now = new Date();
    const localTime = new Date(
      now.getTime() + (3 * 60 + now.getTimezoneOffset()) * 60000
    );

    const hour = localTime.getHours();

    let greeting = "Habari";

    if (hour >= 5 && hour < 12) {
      greeting = "Habari ya asubuhi";
    } else if (hour >= 12 && hour < 17) {
      greeting = "Habari ya mchana";
    } else if (hour >= 17 && hour < 21) {
      greeting = "Habari ya jioni";
    } else {
      greeting = "Habari usiku";
    }

    if (greetingEl) {
      greetingEl.innerHTML = `
        ${greeting}
        <a href="/user/${currentUser.username}" class="greeting-user">
          ${currentUser.jina}
        </a>
        ${currentUser.kituo}
      `;
    }

    const usersResponse = await fetch("/api/users");

    if (usersResponse.ok) {
      allUsers = await usersResponse.json();
    }

  } catch (err) {
    console.error("Greeting error:", err);
  }
}

loadGreeting();

// ====== PARSE SWAHILI DATE ======
function parseSwahiliDate(str) {
  if (!str) return null;

  const months = {
    "Januari": 0,
    "Februari": 1,
    "Machi": 2,
    "Aprili": 3,
    "Mei": 4,
    "Juni": 5,
    "Julai": 6,
    "Agosti": 7,
    "Septemba": 8,
    "Oktoba": 9,
    "Novemba": 10,
    "Desemba": 11
  };

  const m = str.match(
    /(\d{1,2}) (\w+) (\d{4}), (\d{2}):(\d{2}):(\d{2})/
  );

  if (!m) return null;

  const [, d, mo, y, h, mi, s] = m;

  if (months[mo] === undefined) return null;

  return new Date(y, months[mo], d, h, mi, s);
}

// ====== FORMAT DATE ======
function formatDate(ts) {
  if (!ts) return "Haijulikani";

  let d = new Date(ts);

  if (isNaN(d)) {
    d = parseSwahiliDate(ts);
  }

  if (!d || isNaN(d)) {
    return "Haijulikani";
  }

  return d.toLocaleString("sw-TZ", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });
}

// ====== HIGHLIGHT @MENTIONS ======
function highlightMentions(text) {
  return String(text || "").replace(
    /@(\w+)/g,
    (match, username) => {
      return `<a href="/user/${username}" class="mention">@${username}</a>`;
    }
  );
}

// ====== FETCH REPORTS ======
async function fetchReports(page = 1) {
  if (fetchTimeout) {
    clearTimeout(fetchTimeout);
  }

  fetchTimeout = setTimeout(async () => {
    try {
      currentPage = page;

      const params = new URLSearchParams({
        clinic: clinicFilter?.value || "",
        username: usernameFilter?.value.trim() || "",
        search: searchFilter?.value.trim() || "",
        startDate: startDateFilter?.value
          ? new Date(startDateFilter.value).toISOString()
          : "",
        endDate: endDateFilter?.value
          ? (() => {
              const d = new Date(endDateFilter.value);
              d.setHours(23, 59, 59, 999);
              return d.toISOString();
            })()
          : "",
        page,
        limit: 15
      });

      reportsContainer.innerHTML = "Inapakia ripoti...";

      const res = await fetch(`/api/reports?${params.toString()}`);

      if (!res.ok) {
        throw new Error("Imeshindwa kupakia ripoti.");
      }

      const data = await res.json();

      reportsContainer.innerHTML = "";

      if (!data.reports || !data.reports.length) {
        reportsContainer.innerHTML = "<p>Hakuna ripoti bado.</p>";
        return;
      }

      totalPages = data.totalPages || 1;

      data.reports.sort((a, b) => {
        const A = parseSwahiliDate(a.timestamp) || new Date(a.timestamp);
        const B = parseSwahiliDate(b.timestamp) || new Date(b.timestamp);

        return B - A;
      }).forEach(report => {
        reportsContainer.appendChild(renderReportCard(report));
      });

      renderPagination();

    } catch (err) {
      console.error("Fetch reports error:", err);
      reportsContainer.innerHTML =
        "<p>Hitilafu katika kupakia ripoti.</p>";
    }
  }, 300);
}

// ====== RENDER ONE REPORT ======
function renderReportCard(report) {
  const card = document.createElement("div");
  card.className = "report-card";

  report.comments = report.comments || [];

  card.innerHTML = `
    <div class="report-header">
      <a href="/user/${report.username}" class="avatar">
        ${(report.username || "?").charAt(0).toUpperCase()}
      </a>

      <div class="user-info">
        <a href="/user/${report.username}" class="username">
          ${report.username || "Unknown"}
        </a>

        <span class="time">${formatDate(report.timestamp)}</span>
        <span class="clinic">${report.clinic || ""}</span>
      </div>
    </div>

    <div class="report-caption">
      ${highlightMentions(report.description)}
    </div>

    ${
      report.image
        ? `<div class="report-image">
             <img src="${report.image}" alt="Ripoti">
           </div>`
        : ""
    }

    <div class="report-actions">
      <button class="thumb-up">
        👍 ${report.thumbs_up || 0}
      </button>

      <button class="thumb-down">
        👎 ${report.thumbs_down || 0}
      </button>

      <span class="comment-toggle">💬</span>
    </div>

    <div class="commentsList">
      ${report.comments.map(c => {
        const avatarHtml = c.avatar
          ? `<img class="comment-avatar-img"
                  src="${c.avatar}"
                  alt="${c.username}"/>`
          : `<div class="comment-avatar-initial">
               <a href="/user/${c.username}">
                 ${(c.username || "?").charAt(0).toUpperCase()}
               </a>
             </div>`;

        return `
          <div class="comment-item">
            <div class="comment-header">
              ${avatarHtml}

              <div>
                <a href="/user/${c.username}" class="username">
                  ${c.username || "Unknown"}
                </a>

                <span class="clinic">
                  (${c.clinic || ""})
                </span>

                <span class="time">
                  ${formatDate(c.timestamp)}
                </span>
              </div>
            </div>

            <p>${highlightMentions(c.comment)}</p>
          </div>
        `;
      }).join("")}
    </div>

    <div class="comment-input" style="display:none;">
      <input
        type="text"
        placeholder="Andika maoni yako"
        name="commentText"
      >

      <div class="mentionBox" style="display:none;"></div>

      <button class="sendCommentBtn">Tuma</button>
    </div>
  `;

  const commentsList = card.querySelector(".commentsList");
  const inpDiv = card.querySelector(".comment-input");
  const inp = inpDiv.querySelector("input[name='commentText']");
  const mentionBox = inpDiv.querySelector(".mentionBox");
  const sendBtn = card.querySelector(".sendCommentBtn");
  const toggleBtn = card.querySelector(".comment-toggle");

  // ===== TOGGLE COMMENT INPUT =====
  toggleBtn.addEventListener("click", () => {
    const isHidden = inpDiv.style.display === "none";

    inpDiv.style.display = isHidden ? "flex" : "none";

    if (isHidden) {
      inp.focus();
    }
  });

  // ===== MENTION SUGGESTION =====
  inp.addEventListener("keyup", () => {
    const match = inp.value.match(/@(\w*)$/);

    if (match) {
      const q = match[1].toLowerCase();

      const suggest = [
        ...new Set(
          allUsers.filter(u => u.toLowerCase().startsWith(q))
        )
      ];

      if (suggest.length) {
        mentionBox.innerHTML = suggest
          .map(u => `<div class="sItem">${u}</div>`)
          .join("");

        mentionBox.style.display = "block";
      } else {
        mentionBox.style.display = "none";
      }

    } else {
      mentionBox.style.display = "none";
    }
  });

  mentionBox.addEventListener("click", e => {
    if (e.target.classList.contains("sItem")) {
      inp.value = inp.value.replace(
        /@(\w*)$/,
        "@" + e.target.innerText + " "
      );

      mentionBox.style.display = "none";
      inp.focus();
    }
  });

  // ===== SEND COMMENT =====
  sendBtn.addEventListener("click", async () => {
    const txt = inp.value.trim();

    if (!txt) {
      return alert("Andika maoni yako.");
    }

    inp.value = "";

    const tempDiv = document.createElement("div");
    tempDiv.className = "comment-item";

    tempDiv.innerHTML = `
      <div class="comment-header">
        <a href="/user/${currentUser.username}" class="username">
          ${currentUser.jina || ""}
        </a>

        <span class="clinic">
          (${currentUser.kituo || ""})
        </span>

        <span class="time">
          ${formatDate(new Date().toISOString())}
        </span>
      </div>

      <p>${highlightMentions(txt)}</p>
    `;

    commentsList.prepend(tempDiv);
    inpDiv.style.display = "none";

    try {
      const res = await fetch(`/api/comments/${report.id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          comment: txt
        })
      });

      if (!res.ok) {
        throw new Error(await res.text());
      }

      const saved = await res.json();

      tempDiv.querySelector(".username").textContent =
        saved.username;

      tempDiv.querySelector(".time").textContent =
        formatDate(saved.timestamp);

      report.comments.unshift(saved);

    } catch (err) {
      console.error("Comment error:", err);
      alert("Tatizo ku-post comment");
      tempDiv.remove();
    }
  });

  // ===== THUMBS / REACTIONS =====
  const thumbUp = card.querySelector(".thumb-up");
  const thumbDown = card.querySelector(".thumb-down");

  if (
    report.username === currentUser.jina &&
    report.clinic === currentUser.kituo
  ) {
    thumbUp.disabled = true;
    thumbDown.disabled = true;

  } else {
    thumbUp.addEventListener("click", async () => {
      try {
        const r = await fetch(`/api/reactions/${report.id}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            type: "up"
          })
        });

        if (!r.ok) {
          throw new Error(await r.text());
        }

        const d = await r.json();

        report.thumbs_up = d.thumbs_up;
        report.thumbs_down = d.thumbs_down;

        thumbUp.textContent = `👍 ${d.thumbs_up}`;
        thumbDown.textContent = `👎 ${d.thumbs_down}`;

      } catch (err) {
        console.error("Thumb up error:", err);
        alert("Tatizo kupiga thumb");
      }
    });

    thumbDown.addEventListener("click", async () => {
      try {
        const r = await fetch(`/api/reactions/${report.id}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            type: "down"
          })
        });

        if (!r.ok) {
          throw new Error(await r.text());
        }

        const d = await r.json();

        report.thumbs_up = d.thumbs_up;
        report.thumbs_down = d.thumbs_down;

        thumbUp.textContent = `👍 ${d.thumbs_up}`;
        thumbDown.textContent = `👎 ${d.thumbs_down}`;

      } catch (err) {
        console.error("Thumb down error:", err);
        alert("Tatizo kupiga thumb");
      }
    });
  }

  return card;
}

// ====== RENDER PAGINATION ======
function renderPagination() {
  const old = reportsContainer.querySelector(".pagination");

  if (old) {
    old.remove();
  }

  const p = document.createElement("div");
  p.className = "pagination";

  if (currentPage > 1) {
    const b = document.createElement("button");

    b.textContent = "Prev";
    b.onclick = () => fetchReports(currentPage - 1);

    p.appendChild(b);
  }

  for (let i = 1; i <= totalPages; i++) {
    const b = document.createElement("button");

    b.textContent = i;

    if (i === currentPage) {
      b.disabled = true;
      b.classList.add("current");
    }

    b.onclick = () => fetchReports(i);

    p.appendChild(b);
  }

  if (currentPage < totalPages) {
    const b = document.createElement("button");

    b.textContent = "Next";
    b.onclick = () => fetchReports(currentPage + 1);

    p.appendChild(b);
  }

  reportsContainer.appendChild(p);
}

// ====== FILTER EVENTS ======
[
  clinicFilter,
  usernameFilter,
  searchFilter,
  startDateFilter,
  endDateFilter
]
  .filter(Boolean)
  .forEach(el => {
    el.addEventListener("input", () => fetchReports(1));
  });

// ====== SUBMIT NEW REPORT ======
if (reportForm) {
  reportForm.addEventListener("submit", async e => {
    e.preventDefault();

    if (formStatus) {
      formStatus.textContent = "Inatuma ripoti...";
    }

    const submitBtn = reportForm.querySelector(
      'button[type="submit"]'
    );

    if (submitBtn) {
      submitBtn.disabled = true;
    }

    try {
      const fd = new FormData(reportForm);

      const response = await fetch("/submit", {
        method: "POST",
        body: fd
      });

      const responseText = await response.text();

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(
          response.status === 401 || response.redirected
            ? "Session yako imeisha. Tafadhali ingia tena."
            : "Server imerudisha majibu yasiyo sahihi. Angalia Render logs."
        );
      }

      if (!response.ok) {
        throw new Error(
          data.error || "Tatizo ku-hifadhi ripoti."
        );
      }

      if (reportsContainer) {
        reportsContainer.prepend(renderReportCard(data));
      }

      if (formStatus) {
        formStatus.textContent = "Ripoti imehifadhiwa!";
      }

      reportForm.reset();

    } catch (err) {
      console.error("Report submission error:", err);

      if (formStatus) {
        formStatus.textContent =
          err.message || "Hitilafu imetokea wakati wa kutuma ripoti.";
      }

    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
      }
    }
  });
}

// ====== INITIAL LOAD ======
fetchReports();
