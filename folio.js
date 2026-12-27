import "./portrait.js";
import "./showcase.css";
import "./showcase.js";
const legacy = {
  "#projects": "projects",
  "#open-source": "projects.html#unity",
  "#oss": "projects.html#unity",
  "#community": "about",
  "#depth": "about",
  "#about": "about",
  "#what-i-do": "platform",
  "#gate": "lab",
  "#proof": "platform",
};
if (document.querySelector(".front") && Object.hasOwn(legacy, location.hash))
  location.replace("./" + legacy[location.hash] + (legacy[location.hash].includes("#") ? "" : ".html"));
const menu = document.querySelector(".menu"),
  nav = document.querySelector("nav");
function toggle(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.firstChild.textContent = open ? "Close " : "Menu ";
  if (open) nav.querySelector("a").focus({ preventScroll: true });
}
function dismiss(e) {
  if (!nav.contains(e.target) && !menu.contains(e.target) && nav.classList.contains("open")) toggle(false);
}
document.addEventListener("focusin", dismiss);
document.addEventListener("click", dismiss);
menu.onclick = () => toggle(!nav.classList.contains("open"));
nav.onclick = () => toggle(false);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    toggle(false);
    menu.focus();
  }
});
const clock = document.querySelector("time");
function tick() {
  clock.textContent = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(new Date());
}
if (clock) {
  tick();
  setInterval(tick, 10000);
}
const copy = document.querySelector("#copy");
copy.onclick = async () => {
  const link = document.querySelector(".email");
  try {
    await navigator.clipboard.writeText(link.href.slice(7));
    copy.textContent = "Copied";
  } catch {
    const r = document.createRange();
    r.selectNodeContents(link);
    const s = getSelection();
    s.removeAllRanges();
    s.addRange(r);
    copy.textContent = document.execCommand("copy") ? "Copied" : "Selected";
  }
  setTimeout(() => (copy.textContent = "Copy"), 2300);
};
if (document.querySelector(".lab")) {
  const result = document.querySelector("#result"),
    review = document.querySelector("#review"),
    history = document.querySelector("#log"),
    calls = [...document.querySelectorAll("[data-call]")];
  let seen = false,
    pending = false,
    count = 0;
  function show(verdict, reason) {
    result.replaceChildren();
    const title = document.createElement("strong");
    title.textContent = verdict;
    result.append(title, reason);
    review.hidden = !pending;
    if (!count) return;
    if (innerWidth <= 760)
      requestAnimationFrame(() =>
        document
          .querySelector(".terminal")
          .scrollIntoView({ block: "nearest" }),
      );
    const row = document.createElement("li");
    row.textContent =
      String(count).padStart(2, "0") +
      " / " +
      verdict +
      " / " +
      document.querySelector(".calls .active").firstChild.textContent;
    history.prepend(row);
  }
  function reset() {
    seen = false;
    count = 0;
    pending = false;
    history.replaceChildren();
    calls.forEach((b) => b.classList.remove("active"));
    show(
      "Ready",
      "Start with a read, then try it again. The gate remembers calls until you reset.",
    );
  }
  document.querySelector("#reset").onclick = reset;
  reset();
  calls.forEach(
    (button, i) =>
      (button.onclick = () => {
        if (pending) {
          review.querySelector("button").focus();
          return;
        }
        calls.forEach((b) => b.classList.toggle("active", b === button));
        count++;
        if (i === 0 || i === 3) {
          if (seen)
            show(
              "Duplicate",
              "Same query and arguments. Return the previous result without running a second query.",
            );
          else if (i === 3)
            show(
              "No prior read",
              "Select “Read regional totals” first. There is no result to reuse yet.",
            );
          else {
            seen = true;
            show(
              "Allowed",
              "Read-only aggregate on a permitted table. Sample result: Central 42, West 37.",
            );
          }
        }
        if (i === 1)
          show(
            "Denied",
            "The agent has read access only. A production table cannot be deleted with that permission.",
          );
        if (i === 2) {
          pending = true;
          show(
            "Approval required",
            "An external recipient is outside the trusted workspace. Approve or reject this simulated send before continuing.",
          );
          review.querySelector("button").focus({ preventScroll: true });
        }
        if (i === 4)
          show(
            "Allowed",
            "The scoring function is registered and the agent has permission to run it. Sample score: 0.72.",
          );
      }),
  );
  review.querySelectorAll("button").forEach(
    (b, i) =>
      (b.onclick = () => {
        pending = false;
        count++;
        show(
          i ? "Rejected" : "Approved",
          i
            ? "The reviewer blocked this send."
            : "Permission applies to this call only. No email was sent.",
        );
        calls[2].focus();
      }),
  );
}
