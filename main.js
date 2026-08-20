const pageRoutes = {
  home: "index.html",
  about: "about.html",
  academics: "academics.html",
  admissions: "admissions.html",
  facilities: "facilities.html",
  gallery: "gallery.html",
  contact: "contact.html",
};

function navigateToPage(page) {
  if (pageRoutes[page]) {
    window.location.href = pageRoutes[page];
  }
}

function onScrollNav() {
  const nav = document.getElementById("navbar");
  if (!nav) return;
  const hasHero = document.querySelector(".hero-bg, .page-header");
  // If the page has no hero/header image, keep the navbar dark by default
  if (!hasHero) {
    nav.classList.add("nav-scrolled");
    return;
  }

  if (window.scrollY > 60) nav.classList.add("nav-scrolled");
  else nav.classList.remove("nav-scrolled");
}

window.addEventListener("scroll", onScrollNav);

function toggleMenu() {
  const menu = document.getElementById("mobile-menu");
  menu?.classList.toggle("open");
}

function showToast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  const message = document.getElementById("toast-msg");
  if (message) message.textContent = msg;
  t.classList.remove("translate-y-10", "opacity-0");
  t.classList.add("translate-y-0", "opacity-100");
  setTimeout(() => {
    t.classList.add("translate-y-10", "opacity-0");
    t.classList.remove("translate-y-0", "opacity-100");
  }, 3500);
}

function observeFadeUps() {
  const els = document.querySelectorAll(".fade-up");
  if (!els.length) return;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e, i) => {
        if (e.isIntersecting) {
          setTimeout(() => e.target.classList.add("visible"), i * 100);
        }
      });
    },
    { threshold: 0.1 },
  );
  els.forEach((el) => io.observe(el));
}

function filterGallery(cat, btn) {
  document.querySelectorAll(".gallery-filter").forEach((b) => {
    b.classList.remove("bg-navy", "text-white");
    b.classList.add("bg-white", "border", "border-gray-200", "text-navy");
  });
  btn.classList.add("bg-navy", "text-white");
  btn.classList.remove("bg-white", "border-gray-200", "text-navy");
  const items = document.querySelectorAll("#gallery-grid [data-cat]");
  items.forEach((item) => {
    if (cat === "all" || item.dataset.cat === cat) {
      item.style.display = "block";
    } else {
      item.style.display = "none";
    }
  });
}

function showSuccessModal(appId) {
  const modal = document.getElementById("success-modal");
  const appIdField = document.getElementById("success-app-id");
  if (!modal || !appIdField) return;
  appIdField.textContent = appId;
  modal.classList.remove("hidden");
  const check = document.getElementById("success-check");
  if (check) check.style.animation = "pulse 0.5s ease-in-out";
}

function closeSuccessModal() {
  const modal = document.getElementById("success-modal");
  modal?.classList.add("hidden");
}

async function submitApplication(event) {
  event?.preventDefault();
  const form = event?.target.closest(".space-y-5");
  if (!form) return;
  const inputs = form.querySelectorAll("input, select, textarea");
  const appData = {
    childFirstName: inputs[0]?.value || "",
    childLastName: inputs[1]?.value || "",
    dateOfBirth: inputs[2]?.value || "",
    applyingFor: inputs[3]?.value || "",
    parentName: inputs[4]?.value || "",
    parentPhone: inputs[5]?.value || "",
    parentEmail: inputs[6]?.value || "",
    additionalMessage: inputs[7]?.value || "",
  };

  if (
    !appData.childFirstName ||
    !appData.childLastName ||
    !appData.dateOfBirth ||
    !appData.applyingFor ||
    !appData.parentName ||
    !appData.parentPhone
  ) {
    showToast("Please fill in all required fields (*)");
    return;
  }

  const phonePattern = /^\+?[0-9\s-]{7,15}$/;
  const emailPattern = /[^\s@]+@[^\s@]+\.[^\s@]+/;
  if (!phonePattern.test(appData.parentPhone)) {
    showToast("Please enter a valid phone number.");
    return;
  }
  if (appData.parentEmail && !emailPattern.test(appData.parentEmail)) {
    showToast("Please enter a valid email address.");
    return;
  }

  try {
    const { submitApplication: firebaseSubmitApp } =
      await import("./admissions.js");
    const result = await firebaseSubmitApp(appData);
    showSuccessModal(result.applicationId.substring(0, 8).toUpperCase());
    inputs.forEach((input) => {
      if (input.type !== "email" && input.type !== "tel") {
        input.value = "";
      }
    });
  } catch (error) {
    console.error("Error submitting application:", error);
    showToast(
      error.message || "Error submitting application. Please try again.",
    );
  }
}

function submitContact(event) {
  event?.preventDefault();
  showToast("Message sent! Our team will respond shortly.");
}

function getClassOrder() {
  return [
    "Pre-Primary 1",
    "Pre-Primary 2",
    "Grade 1",
    "Grade 2",
    "Grade 3",
    "Grade 4",
    "Grade 5",
    "Grade 6",
    "Grade 7 (JSS)",
    "Grade 8 (JSS)",
    "Grade 9 (JSS)",
  ];
}

function sortSpacesByClass(spaces) {
  const order = getClassOrder();
  return Object.entries(spaces).sort(
    ([a], [b]) => order.indexOf(a) - order.indexOf(b),
  );
}

async function loadAvailableSpaces() {
  const container = document.getElementById("available-spaces-list");
  if (!container) return;
  try {
    const { getAvailableSpaces } = await import("./admissions.js");
    const spaces = await getAvailableSpaces();
    const html = sortSpacesByClass(spaces)
      .map(
        ([className, count]) => `
          <div class="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
            <div class="flex items-center justify-between gap-4">
              <div>
                <h4 class="text-sm font-semibold text-navy">${className}</h4>
                <p class="text-slate2 text-xs mt-1">Seats currently available for this class.</p>
              </div>
              <div class="text-gold font-bold text-sm">${count} spaces</div>
            </div>
          </div>
        `,
      )
      .join("");
    container.innerHTML = `<div class="grid gap-3 sm:grid-cols-2">${html}</div>`;
  } catch (error) {
    console.error("Error loading available spaces:", error);
    container.innerHTML =
      '<div class="text-slate2 text-xs text-center py-4">Unable to load available spaces</div>';
  }
}

async function loadApplyingForOptions() {
  const select = document.getElementById("applying-for-select");
  if (!select) return;
  try {
    const { getAvailableSpaces } = await import("./admissions.js");
    const spaces = await getAvailableSpaces();
    const existingClasses = Array.from(select.querySelectorAll("option")).map(
      (opt) => opt.textContent,
    );
    Object.keys(spaces).forEach((className) => {
      if (!existingClasses.includes(className)) {
        const option = document.createElement("option");
        option.value = className;
        option.textContent = className;
        select.appendChild(option);
      }
    });
  } catch (error) {
    console.error("Error loading applying for options:", error);
  }
}

async function loadNewsForHomepage() {
  const newsGrid = document.getElementById("news-grid");
  if (!newsGrid) return;
  try {
    const { collection, query, orderBy, getDocs } =
      await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
    const { firebaseConfig, db } = await import("./firebase-config.js").catch(
      () => ({}),
    );
    if (!firebaseConfig || !db) {
      console.warn("Firebase config not available");
      return;
    }
    function truncateText(text, maxSentences = 2) {
      if (!text) return "";
      const clean = text.replace(/\s+/g, " ").trim();
      const sentences = clean.match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g) || [
        clean,
      ];
      const excerpt = sentences.slice(0, maxSentences).join(" ").trim();
      return excerpt && excerpt.length < clean.length ? excerpt + "…" : excerpt;
    }
    const q = query(collection(db, "school_news"), orderBy("date", "desc"));
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      newsGrid.innerHTML = `
        <div class="card-hover bg-white rounded-2xl overflow-hidden border border-gray-100 fade-up shadow-md hover:shadow-xl transition-shadow md:col-span-3 p-10 text-center">
          <div class="gold-line mx-auto mb-5"></div>
          <div class="text-3xl mb-3">📰</div>
          <h3 class="font-serif text-xl font-bold text-navy mb-2">No updates yet</h3>
          <p class="text-slate2 text-sm max-w-md mx-auto">News published by the director will appear here as soon as it is shared.</p>
        </div>
      `;
      return;
    }
    const articles = snapshot.docs
      .slice(0, 3)
      .map((doc) => ({ id: doc.id, ...doc.data() }));
    newsGrid.innerHTML = articles
      .map((article) => {
        const imageSrc =
          article.imageBase64 || article.imageUrl || article.imageDataUrl || "";
        const excerpt = truncateText(article.description, 2);
        const dateText = article.date
          ? new Date(article.date).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })
          : "";
        return `
          <div class="card-hover bg-white rounded-2xl overflow-hidden border border-gray-100 fade-up shadow-md hover:shadow-xl transition-shadow flex flex-col">
            <div class="img-overlay h-56 overflow-hidden bg-slate-100 relative">
              <img src="${imageSrc}" alt="${article.title || "School update"}" class="w-full h-full object-cover" />
            </div>
            <div class="p-6">
              <div class="text-gold text-xs font-bold uppercase tracking-wider mb-2">${article.category || "News"}</div>
              <div class="text-slate2 text-[11px] uppercase tracking-[0.2em] mb-2">${dateText}</div>
              <h3 class="font-serif text-xl font-bold text-navy mb-3">${article.title || "Latest announcement"}</h3>
              <p class="text-slate2 text-sm leading-relaxed mb-4">${excerpt}</p>
            </div>
          </div>
        `;
      })
      .join("");
  } catch (error) {
    console.error("Error loading homepage news:", error);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  observeFadeUps();
  loadAvailableSpaces();
  loadApplyingForOptions();
  loadNewsForHomepage();
  onScrollNav();
});
