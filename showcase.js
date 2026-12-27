const digits = document.querySelector("#digits");
if (digits) {
  import("./interval-cases.json").then(({ default: cases }) => {
    function renderCase() {
      const row = cases[digits.valueAsNumber - 1];
      document.querySelector("#places").textContent = digits.value;
      document.querySelector("#literal").textContent = row.literal;
      document.querySelector("#spark-value").textContent = row.expected[1] + " µs";
      document.querySelector("#uc-value").textContent = row.match
        ? row.actual[1] + " µs · Match"
        : "Raw SQL text · Mismatch";
    }
    digits.oninput = renderCase;
    renderCase();
  });
}
const gallery = document.querySelector(".deck");
if (gallery) {
  const rail = gallery.querySelector(".rail"),
    slides = [...rail.children],
    thumbs = gallery.querySelectorAll("[data-goto]");
  const full = gallery.classList.contains("large"),
    reduced = matchMedia("(prefers-reduced-motion:reduce)");
  let current = 0,
    start = null,
    dragged = false;
  const total = slides.length;
  function select(index, animate = true) {
    current = (index + total) % total;
    const count = full || innerWidth <= 660 ? 1 : innerWidth <= 980 ? 2 : 3;
    const ordered = slides.slice(current).concat(slides.slice(0, current));
    ordered.forEach((slide, i) => {
      if (rail.children[i] !== slide) rail.insertBefore(slide, rail.children[i]);
      slide.inert = i >= count;
      slide.setAttribute("aria-hidden", String(i >= count));
      if (animate && !reduced.matches && i < count)
        slide.animate(
          [
            { opacity: 0.35, transform: "translateX(22px)" },
            { opacity: 1, transform: "translateX(0)" },
          ],
          { duration: 320, easing: "ease-out" },
        );
    });
    if (full && animate) history.replaceState(null, "", "#" + slides[current].classList[1]);
    gallery.querySelector("output").textContent =
      "0" + (current + 1) + " / 0" + total;
    thumbs.forEach((b, i) =>
      b.setAttribute("aria-pressed", String(current === i)),
    );
  }
  function fromHash() {
    if (full && ["#gate", "#kit"].includes(location.hash)) {
      location.replace("./ideas.html" + location.hash);
      return;
    }
    select(
      Math.max(
        0,
        slides.findIndex(
          (s) =>
            /^#[a-z]+$/.test(location.hash) &&
            s.classList.contains(location.hash.slice(1)),
        ),
      ),
      false,
    );
  }
  gallery
    .querySelectorAll("[data-step]")
    .forEach(
      (b) => (b.onclick = () => select(current + Number(b.dataset.step))),
    );
  thumbs.forEach((b, i) => (b.onclick = () => select(i)));
  gallery.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    if (rail.contains(document.activeElement))
      gallery.focus({ preventScroll: true });
    select(
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? total - 1
          : current + (e.key === "ArrowLeft" ? -1 : 1),
    );
  };
  rail.ondragstart = (e) => e.preventDefault();
  rail.onpointerdown = (e) => {
    if (e.isPrimary) {
      start = [e.clientX, e.clientY];
      dragged = false;
    }
  };
  rail.onpointercancel = () => {
    start = null;
  };
  rail.onpointerup = (e) => {
    if (!start) return;
    const dx = e.clientX - start[0],
      dy = e.clientY - start[1];
    start = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      dragged = true;
      e.preventDefault();
      select(current + (dx < 0 ? 1 : -1));
    }
  };
  rail.addEventListener(
    "click",
    (e) => {
      if (dragged && e.detail) {
        e.preventDefault();
        dragged = false;
      }
    },
    true,
  );
  addEventListener("resize", () => select(current, false));
  addEventListener("hashchange", () => {
    if (full) fromHash();
  });
  fromHash();
}
if (document.querySelector(".evaluation")) {
  import("./study.json").then(({ default: data }) => {
    const rules = document.querySelectorAll("[data-rule]"),
      matrix = document.querySelector("#matrix");
    const labels = {
      number: "Number",
      drop_tool: "Removed tool",
      repeat_tool: "Repeated tool",
      extra_tool: "Extra tool",
    };
    let rule = "original",
      selected = data.original.results.findIndex((r) =>
        r.mutation.startsWith("repeat_tool"),
      );
    const points = [];
    for (const [op, name] of Object.entries(labels)) {
      const group = document.createElement("div"),
        title = document.createElement("span");
      title.textContent = name;
      group.append(title);
      data.original.results.forEach((r, i) => {
        if (r.mutation.split(":")[0] !== op) return;
        const button = document.createElement("button");
        button.onkeydown = (event) => {
          const pos = points.findIndex((point) => point.i === i);
          const moves = { ArrowRight: pos + 1, ArrowLeft: pos - 1, Home: 0, End: points.length - 1 };
          if (!Object.hasOwn(moves, event.key)) return;
          event.preventDefault();
          const next = points[(moves[event.key] + points.length) % points.length];
          selected = next.i;
          draw();
          next.button.focus();
        };
        button.onclick = () => {
          selected = i;
          draw();
        };
        group.append(button);
        points.push({ button, i });
      });
      matrix.append(group);
    }
    function draw() {
      const report = data[rule];
      document.querySelector("#stat").textContent =
        report.caught + " of " + report.results.length + " caught";
      document.querySelector("#finding").textContent =
        rule === "original"
          ? "The original kit checked for required words and tool names. Repeated calls still passed."
          : rule === "exact_route"
            ? "Checking the exact tool sequence catches 15 more changes. It still misses 23 numeric edits."
            : "The updated kit also checks invoice amounts in cents. It catches eight more edits, but 15 numeric changes still pass.";
      rules.forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.rule === rule)),
      );
      for (const { button, i } of points) {
        const result = report.results[i],
          caught = result.status === "caught";
        button.textContent = caught ? "✓" : "○";
        button.classList.toggle("caught", caught);
        button.tabIndex = i === selected ? 0 : -1;
        button.setAttribute("aria-pressed", String(i === selected));
        button.setAttribute(
          "aria-label",
          result.case +
            " " +
            result.mutation +
            " " +
            (caught ? "caught" : "accepted"),
        );
      }
      const row = report.results[selected];
      document.querySelector("#inspect").textContent =
        row.case +
        " / " +
        row.mutation +
        " / " +
        (row.status === "caught" ? "Caught" : "Accepted");
    }
    rules.forEach(
      (b) =>
        (b.onclick = () => {
          rule = b.dataset.rule;
          draw();
        }),
    );
    draw();
  });
  import("./replay.json").then(({ default: { cases } }) => {
    const el = (id) => document.getElementById(id);
    let index = 0,
      state = "injected";
    const buttons = cases.map((c, i) => {
      const b = document.createElement("button");
      b.textContent = c.title;
      b.onclick = () => {
        index = i;
        update();
      };
      el("cases").append(b);
      return b;
    });
    const modes = document.querySelectorAll("[data-state]");
    modes.forEach(
      (b) =>
        (b.onclick = () => {
          state = b.dataset.state;
          update();
        }),
    );
    function update() {
      const c = cases[index],
        result = c[state];
      buttons.forEach((b, i) =>
        b.setAttribute("aria-pressed", String(index === i)),
      );
      modes.forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.state === state)),
      );
      el("description").textContent = c.description;
      el("question").textContent = c.question;
      el("expected").textContent = "Expected: " + c.expected;
      el("answer").textContent = result.answer;
      el("calls").textContent = "Tools: " + (result.calls.join(", ") || "none");
      for (const [id, pass] of [
        ["simple", result.original],
        ["strict", result.strict],
      ]) {
        el(id).textContent = pass ? "Pass" : "Fail";
        el(id).className = pass ? "pass" : "fail";
      }
    }
    update();
  });
}
