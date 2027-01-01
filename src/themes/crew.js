// Alternate kittens and grown-ups, drawing without replacement in each group.
export function crewOrder() {
  const groups = ["kitten", "cat"].map((kind) =>
    Array.from({ length: 24 }, (_, i) => ({
      kind,
      src: `./crew/${kind}-${i}.webp`,
      victory: `./crew/victory/${kind}-${i}.webp`,
    })),
  );
  return Array.from({ length: 48 }, (_, i) => {
    const pool = groups[i % 2];
    return pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
  });
}

export function bindCrew(root, kitten, fish, heart) {
  const dock = root.querySelector(".dock");
  let order, count, translate;
  function start(t) {
    translate = t;
    count = 0;
    order = crewOrder();
    dock.replaceChildren();
  }
  function arrive(done) {
    if (done <= count) return;
    const fragment = document.createDocumentFragment();
    while (count < done) {
      const { kind, src, victory } = order[count++];
      const btn = document.createElement("button");
      btn.className = "sailor";
      btn.dataset.kind = kind;
      btn.setAttribute(
        "aria-label",
        (kind === "kitten"
          ? translate("Klappa kattungen", "Pet kitten")
          : translate("Klappa vuxen katt", "Pet adult cat")) +
          " " +
          count,
      );
      btn.innerHTML = `<span class="skiff"><img alt="" draggable="false" src="${src}"><span class="catch">${fish}</span><span class="joy">${heart}</span></span><span class="affection" aria-hidden="true">${heart.repeat(3)}</span>`;
      // Load just this visitor’s pose. Keep its usual artwork until ready.
      const pose = new Image();
      pose.alt = "";
      pose.draggable = false;
      pose.className = "victory";
      pose.fetchPriority = "low";
      pose.onload = () => btn.querySelector(".skiff").append(pose);
      pose.src = victory;
      btn.style.setProperty("--phase", `-${(count * 731) % 2100}ms`);
      kitten.bindVisitor(btn, Math.floor((count - 1) / 2));
      fragment.append(btn);
    }
    dock.append(fragment);
    // Start just beyond the left edge, even when the row is nearly full.
    const arrival = dock.lastElementChild;
    const distance = arrival.getBoundingClientRect().right;
    arrival.style.setProperty("--start", `-${distance}px`);
    arrival.classList.add("sailing");
  }
  return { start, arrive, active: () => dock.lastElementChild };
}
