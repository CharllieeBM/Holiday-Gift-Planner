const KEY = "gift-list";
let s = { cur: "€", people: [] };
try {
  s = JSON.parse(localStorage.getItem(KEY)) || s;
} catch (e) {}
const $ = (id) => document.getElementById(id);
const blank = () => ({ name: "", budget: "", ideas: [""], done: false });
if (!s.people.length) s.people.push(blank());
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch (e) {}
}
function el(tag, props, ...kids) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
}
function totals() {
  const sum = (a) =>
    a.reduce((t, p) => t + (Math.max(0, parseFloat(p.budget)) || 0), 0);
  const done = s.people.filter((p) => p.done);
  $("total").textContent = s.cur + sum(s.people).toFixed(2);
  $("progress").textContent = `${done.length} of ${s.people.length} gifted (${
    s.cur
  }${sum(done).toFixed(2)} of budget)`;
  save();
}
function render() {
  $("list").replaceChildren(
    ...s.people.map((p, i) => {
      const card = el("section", {
        className: "card" + (p.done ? " done" : ""),
      });
      const tick = el("input", {
        type: "checkbox",
        checked: p.done,
        ariaLabel: "Gifted",
      });
      tick.onchange = () => {
        p.done = tick.checked;
        card.classList.toggle("done", p.done);
        totals();
        if (p.done) cheer(p);
      };
      const name = el("input", {
        className: "name",
        value: p.name,
        placeholder: "Who’s it for?",
        ariaLabel: "Name",
      });
      name.oninput = () => {
        p.name = name.value;
        save();
      };
      const del = el("button", {
        className: "link",
        textContent: "✕",
        ariaLabel: "Remove person",
      });
      let armed = false;
      del.onclick = () => {
        if (!armed) {
          armed = true;
          del.textContent = "Remove?";
          return;
        }
        s.people.splice(i, 1);
        render();
      };
      const budget = el("input", {
        type: "number",
        min: 0,
        step: "any",
        inputMode: "decimal",
        value: p.budget,
        placeholder: "0",
      });
      budget.oninput = () => {
        p.budget = budget.value;
        totals();
      };
      const ideas = p.ideas.map((t, j) => {
        const f = el("input", {
          className: "idea",
          value: t,
          placeholder: "Gift option " + (j + 1),
          ariaLabel: "Gift option " + (j + 1),
        });
        f.oninput = () => {
          p.ideas[j] = f.value;
          save();
        };
        return f;
      });
      const more = el("button", {
        className: "link",
        textContent: "+ Add another option",
      });
      more.onclick = () => {
        p.ideas.push("");
        render();
      };
      card.append(
        el("div", { className: "row" }, tick, name, del),
        el("h2", { textContent: "Budget" }),
        el("label", {}, s.cur + " ", budget),
        el("h2", { textContent: "Gift options" }),
        ...ideas,
        more
      );
      return card;
    })
  );
  totals();
}
let timer;
function cheer(p) {
  const left = s.people.filter((x) => !x.done).length;
  const who = p.name.trim();
  $("toast").textContent = left
    ? `Yay, ${who ? who + "’s" : "one"} done! ${left} to go 🎁`
    : "All done! Merry Christmas! 🎅";
  $("toast").classList.add("on");
  clearTimeout(timer);
  timer = setTimeout(() => $("toast").classList.remove("on"), 2500);
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  for (let i = 0; i < (left ? 24 : 60); i++) {
    const b = el("span", {
      className: "bit",
      textContent: ["🎁", "⭐", "❄️", "🎄", "✨"][i % 5],
    });
    document.body.append(b);
    const x = (Math.random() - 0.5) * innerWidth,
      y = (Math.random() - 0.6) * innerHeight;
    b.animate(
      [
        { transform: "none", opacity: 1 },
        { transform: `translate(${x}px,${y}px) rotate(${x}deg)`, opacity: 0 },
      ],
      {
        duration: 1200 + Math.random() * 800,
        easing: "cubic-bezier(.2,.7,.4,1)",
        fill: "forwards",
      }
    ).onfinish = () => b.remove();
  }
}
$("cur").value = s.cur;
$("cur").onchange = (e) => {
  s.cur = e.target.value;
  render();
};
$("add").onclick = () => {
  s.people.push(blank());
  render();
};
render();
