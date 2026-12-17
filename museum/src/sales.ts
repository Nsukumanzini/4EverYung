import { readCart, saveCart } from "../../lib/dock";
type Sale = {
  id: string;
  price: string;
  pricing: string;
  availability: string;
};
let sales: Sale[] = [];
export function actions(id: string) {
  return `<span class="art-actions" data-sale="${id}"><strong></strong><span class="purchase"><button type="button" class="buy"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 3h3l3 13h12l3-9H5M13 2v8m-4-4h8"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg><span>Cart</span></button><a class="quote" target="_top" href="/shop/order/?quote=${id}">Quote</a><a target="_top" href="/customization/?similar=${id}">Customise similar</a></span></span>`;
}
export function refresh() {
  document.querySelectorAll<HTMLElement>("[data-sale]").forEach((box) => {
    const id = box.dataset.sale!;
    const sale = sales.find((s) => s.id === id);
    const available = !sale || sale.availability === "Available";
    const mode = sale?.pricing ?? "Quote";
    box.querySelector("strong")!.textContent = available
      ? (sale?.price ?? "Price on request")
      : sale!.availability;
    const button = box.querySelector("button")!;
    button.hidden = !available;
    const inCart = readCart().includes(id);
    button.querySelector("span")!.textContent = inCart ? "View cart" : "Cart";
    button.setAttribute("aria-label", inCart ? "View cart" : "Add to cart");
    box.querySelector<HTMLAnchorElement>(".quote")!.hidden =
      !available || mode === "Price";
  });
}
window.addEventListener("message", (e) => {
  if (
    e.origin !== location.origin ||
    e.source !== parent ||
    !Array.isArray(e.data?.museumSales)
  )
    return;
  sales = e.data.museumSales;
  refresh();
});
window.addEventListener("storage", refresh);
window.addEventListener("pageshow", refresh);
export function wire(box: HTMLElement, id: string) {
  const row = box.querySelector<HTMLElement>("[data-sale]")!;
  row.onpointerdown = (e) => e.stopPropagation();
  row.onclick = (e) => e.stopPropagation();
  row.querySelector("button")!.onclick = () => {
    const cart = readCart();
    if (cart.includes(id)) {
      window.open("/shop/order/", "_top");
      return;
    }
    saveCart([...cart, id]);
    refresh();
    const dock = document.querySelector<HTMLElement>(".fy-dock");
    if (!dock || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = row.getBoundingClientRect(),
      b = dock.getBoundingClientRect(),
      tile = new Image();
    tile.src = "/museum/catalog/" + id + ".webp";
    tile.alt = "";
    tile.style.cssText =
      "position:fixed;z-index:99999;width:54px;height:62px;border:2px solid ivory;border-radius:6px;object-fit:cover;pointer-events:none;top:0;left:0";
    (box.closest("dialog") ?? document.body).append(tile);
    tile.animate(
      [
        { transform: "translate(" + a.left + "px," + (a.top - 48) + "px)" },
        {
          transform:
            "translate(" +
            b.left +
            "px," +
            b.top +
            "px) rotate(12deg) scale(.12)",
        },
      ],
      { duration: 550, easing: "ease-in-out" },
    ).onfinish = () => {
      tile.remove();
      dock.animate([{ scale: "1.2" }, { scale: "1" }], { duration: 240 });
    };
  };
  refresh();
  parent.postMessage({ artwork: id }, location.origin);
}
