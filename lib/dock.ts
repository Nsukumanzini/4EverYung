export const cartKey = "4ey-order-bag-v1";
let memory: string[] = [];
export function readCart(): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(cartKey) || "[]");
    if (Array.isArray(list))
      return [...new Set<string>(list.filter((x) => typeof x === "string"))];
  } catch {}
  return memory;
}
export function saveCart(ids: string[]) {
  memory = ids;
  try {
    localStorage.setItem(cartKey, JSON.stringify(ids));
  } catch {}
  window.dispatchEvent(new Event("cart-change"));
}
export function mountDock(museum = false) {
  const dock = document.createElement("a");
  dock.className = "fy-dock";
  dock.target = "_top";
  function render() {
    const n = readCart().length;
    dock.classList.toggle("filled", !!n);
    dock.href = n ? "/shop/order/#order" : "https://wa.me/27848534360";
    dock.setAttribute(
      "aria-label",
      n ? "View cart, " + n + " artworks" : "WhatsApp Percy",
    );
    dock.innerHTML = n
      ? `<span class="fy-model"><i></i><i></i><i></i><i></i></span><b>${n}</b>`
      : `<svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true"><path fill="none" stroke="white" stroke-width="2.4" d="M5 23A13 13 0 1 1 10 27L3 29Z"/><path fill="white" d="M10 9q-4 3 2 10t10 4q3-3 0-4l-3-1-2 2q-4-2-5-5l2-2-2-4Z"/></svg>`;
  }
  const place = () => {
    const root =
      (museum &&
        (document.querySelector("#viewer[open]") ||
          document.querySelector("#panel[open]"))) ||
      document.body;
    if (dock.parentNode !== root) root.append(dock);
    dock.classList.toggle(
      "tour",
      museum && root === document.body && !document.querySelector(".at-desk"),
    );
  };
  const observer = new MutationObserver(place);
  if (museum)
    document
      .querySelectorAll("dialog,#gallery")
      .forEach((el) =>
        observer.observe(el, {
          attributes: true,
          attributeFilter: ["open", "class"],
        }),
      );
  place();
  render();
  const events = ["storage", "cart-change", "pageshow"];
  events.forEach((e) => window.addEventListener(e, render));
  return () => {
    observer.disconnect();
    dock.remove();
    events.forEach((e) => window.removeEventListener(e, render));
  };
}
