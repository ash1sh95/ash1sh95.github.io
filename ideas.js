// Keep the preview and full app on exactly the same scheduling model.
const url = new URL("./stagefit/model.mjs", document.baseURI);
import(/* @vite-ignore */ url.href).then(({ plan, sample, parse }) => {
  const { options } = plan(parse(sample()), { slots: 4, rate: 1.2, tolerance: 10 });
  const slider = document.querySelector("#workers");
  const fleet = document.querySelector(".fleet");
  const mascot = document.querySelector(".buddy");
  slider.max = options.length - 1;
  for (let i = 0; i < options.at(-1).workers; i++) {
    const worker = mascot.cloneNode(true);
    worker.removeAttribute("class");
    fleet.append(worker);
  }
  function update() {
    const { workers, seconds, cost } = options[slider.valueAsNumber];
    document.querySelector("#count").textContent = workers;
    slider.setAttribute("aria-valuetext", workers + (workers === 1 ? " worker" : " workers"));
    [...fleet.children].forEach((worker, i) => worker.classList.toggle("idle", i >= workers));
    document.querySelector("#estimate").textContent =
      Math.floor(seconds / 60) + "m " + (seconds % 60) + "s · $" + cost.toFixed(2) + " per run";
  }
  slider.addEventListener("input", update);
  update();
  document.querySelector(".sizing").hidden = false;
}).catch(() => {
  document.querySelector(".feature p.question + p").textContent =
    "The preview couldn’t load. Open Stagefit to try the sample job or replay your own event log.";
});
