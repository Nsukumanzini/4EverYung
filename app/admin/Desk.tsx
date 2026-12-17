"use client";
import { useState, useEffect, useRef, type FormEvent } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  GalleryVerticalEnd,
  LayoutDashboard,
  ClipboardList,
  BadgeCheck,
  Brush,
  Phone,
  Download,
  Search,
  X,
  LogOut,
  Upload,
  LockKeyhole,
  Check,
  ChevronRight,
  ImagePlus,
} from "lucide-react";
import {
  pricingModes,
  mergeArt,
  originals,
  money,
  states,
  stages,
  type Piece,
  type RequestRow,
} from "@/lib/catalog";
import {
  onSnapshot,
  collection,
  doc,
  updateDoc,
  setDoc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  setPersistence,
  browserSessionPersistence,
} from "firebase/auth";

const pages = ["Overview", "Museum", "Orders", "Paid orders", "Customisations"];
const routes = ["overview", "museum", "orders", "paid", "customisations"];
const icons = [
  LayoutDashboard,
  GalleryVerticalEnd,
  ClipboardList,
  BadgeCheck,
  Brush,
];
const date = (time: number) =>
  time
    ? new Date(time).toLocaleDateString("en-ZA", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Pending";
const brand = (
  <img
    className="fy-brand"
    src="/studio/4ever-yung-logo-transparent.png"
    alt="4Ever Yung"
  />
);
function Badge({ value }: { value: string }) {
  return (
    <span className="badge" data-tone={value}>
      {value}
    </span>
  );
}
function sample() {
  return [
    "Carrying Knowledge · #7101",
    "A custom pair of white sneakers with blue flowers.",
    "Braided. · #7103",
    "A mural for a reading room.",
    "Painted slip-ons · #6184",
  ].map((summary, i): RequestRow => ({
    summary,
    id: "sample-00" + (i + 1),
    contact: "sample" + (i + 1) + "@example.invalid",
    date: Date.now() - i * 86400000,
    status: stages[Math.max(0, i - 1)],
    kind: i % 2 ? "customizations" : "orders",
    fileCount: 0,
    name: ["Lebo", "Thuli", "Ayo", "Rose", "Neo"][i],
    phone: "+1202555010" + i,
    paid: i === 4,
    amount: i === 4 ? 1200 : null,
    intent: i === 2 ? "Quote" : "Order",
    notes: "",
  }));
}
async function download(row: RequestRow, i: number) {
  const file = row.attachments![i];
  const { db } = await import("@/lib/firebase");
  const buffers: ArrayBuffer[] = [];
  for (let j = 0; j < file.chunks; j++) {
    const snap = await getDoc(
      doc(db, "customizations", row.id, "references", i + "-" + j),
    );
    const bytes = snap.data()?.content.toUint8Array();
    if (!bytes) throw Error();
    buffers.push(new Uint8Array(bytes).buffer);
  }
  const blob = new Blob(buffers, { type: "application/octet-stream" });
  if (blob.size !== file.size) throw Error();
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = file.name.replace(/[^a-zA-Z0-9._ -]/g, "_");
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
export default function Desk() {
  const [mode, setMode] = useState<"loading" | "login" | "demo" | "live">(
    "loading",
  );
  const [notice, msg] = useState(""),
    [busy, setBusy] = useState(false),
    [email, setEmail] = useState("");
  const [page, go] = useState(0),
    [filter, setFilter] = useState("All"),
    [q, search] = useState(""),
    [type, setType] = useState("All");
  const [art, setArt] = useState<Piece[]>([]),
    [requests, setRequests] = useState<RequestRow[]>([]);
  const [edit, select] = useState<Piece | RequestRow | null>(null),
    [error, fail] = useState(""),
    [loading, setLoading] = useState(true);
  const modal = useRef<HTMLDialogElement>(null);
  const demo = mode === "demo";
  useEffect(() => {
    const change = () => {
      go(Math.max(0, routes.indexOf(location.hash.slice(1))));
      setFilter("All");
      setType("All");
      search("");
      select(null);
    };
    change();
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);

  useEffect(() => {
    if (new URLSearchParams(location.search).has("demo")) {
      setArt(
        originals.map((p, i) => ({
          ...p,
          pricing: pricingModes[i % 3],
          price: i % 3 === 1 ? null : 800 + 150 * i,
          availability: states[[0, 0, 1, 0, 2, 0][i % 6]],
        })),
      );
      setRequests(sample());
      setMode("demo");
      setLoading(false);
      return;
    }
    let live = true,
      off = () => {},
      access = () => {};
    import("@/lib/firebase")
      .then(({ auth, db }) => {
        if (!live) return;
        off = onAuthStateChanged(auth, (user) => {
          access();
          setRequests([]);
          setArt([]);
          select(null);
          if (!user) {
            setMode("login");
            return;
          }
          setMode("loading");
          const deny = () => {
            setMode("login");
            msg(
              "Admin access is missing. Ask the project owner to check your Firebase UID and rules.",
            );
            void signOut(auth);
          };
          access = onSnapshot(
            doc(db, "admins", user.uid),
            (snap) => {
              if (snap.data()?.active === true) {
                setMode("live");
                msg("");
              } else deny();
            },
            deny,
          );
        });
      })
      .catch(() => {
        setMode("login");
        msg("Firebase is unavailable. Check the app configuration.");
      });
    return () => {
      live = false;
      off();
      access();
    };
  }, []);
  useEffect(() => {
    if (mode !== "live") return;
    let live = true;
    const subs: (() => void)[] = [];
    const loaded = new Set<string>();
    setLoading(true);
    const done = (k: string) => {
      loaded.add(k);
      if (loaded.size === 3) setLoading(false);
    };
    const rejected = () => {
      if (live)
        msg(
          "Live data unavailable. Check your connection and Firestore rules, then reload.",
        );
    };
    import("@/lib/firebase").then(({ db }) => {
      if (!live) return;
      subs.push(
        onSnapshot(
          collection(db, "artworks"),
          (snap) => {
            setArt(
              mergeArt(
                snap.docs.map((d) => ({ ...d.data(), id: d.id }) as Piece),
              ),
            );
            done("art");
          },
          rejected,
        ),
      );
      for (const kind of ["orders", "customizations"] as const)
        subs.push(
          onSnapshot(
            collection(db, kind),
            (snap) => {
              const rows = snap.docs.map((d) => {
                const v = d.data();
                return {
                  kind,
                  id: d.id,
                  contact: v.contact,
                  name: v.name,
                  phone:
                    v.phone ??
                    (/^[+0-9 ()-]+$/.test(v.contact) ? v.contact : ""),
                  email: v.email ?? (v.contact.includes("@") ? v.contact : ""),
                  delivery: v.delivery,
                  instructions: v.instructions,
                  service: v.service,
                  idea: v.idea,
                  artworkId: v.artworkId,
                  intent: v.intent,
                  total: v.total,
                  amount: v.amount,
                  paid: v.paid === true,
                  paidAt: v.paidAt?.toMillis(),
                  items: Array.isArray(v.items)
                    ? v.items.filter(
                        (x: any) =>
                          typeof x?.id === "string" &&
                          typeof x.title === "string" &&
                          (x.price === null || typeof x.price === "number"),
                      )
                    : [],
                  attachments:
                    Array.isArray(v.attachments) &&
                    v.attachments.every(
                      (x: any) =>
                        typeof x?.name === "string" &&
                        Number.isInteger(x.chunks) &&
                        x.chunks > 0 &&
                        x.chunks <= 9 &&
                        Number.isInteger(x.size),
                    )
                      ? v.attachments
                      : [],
                  summary: v.summary,
                  date: v.createdAt?.toMillis() || 0,
                  fileCount: v.fileCount || 0,
                  status: v.status || "New",
                  notes: v.notes || "",
                };
              });
              setRequests((old) =>
                [...old.filter((x) => x.kind !== kind), ...rows].sort(
                  (a, b) => b.date - a.date,
                ),
              );
              done(kind);
            },
            rejected,
          ),
        );
    });
    return () => {
      live = false;
      subs.forEach((f) => f());
    };
  }, [mode]);
  useEffect(() => {
    if (edit && !modal.current?.open) modal.current?.showModal();
  }, [edit]);
  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const pass = String(new FormData(e.currentTarget).get("password"));
    setBusy(true);
    msg("");
    try {
      const { auth } = await import("@/lib/firebase");
      await setPersistence(auth, browserSessionPersistence);
      await signInWithEmailAndPassword(auth, email.trim(), pass);
    } catch {
      msg(
        "Couldn’t sign in. Check the email and password, and make sure Email/Password is enabled in Firebase.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function reset() {
    if (!email.trim()) {
      msg("Enter your email address first.");
      return;
    }
    try {
      await sendPasswordResetEmail(
        (await import("@/lib/firebase")).auth,
        email.trim(),
      );
      msg("If the email is registered, look for a password reset message.");
    } catch {
      msg(
        "Couldn’t start a password reset. Check your email and Firebase settings.",
      );
    }
  }
  function show(item: typeof edit) {
    fail("");
    select(item);
  }
  function navigate(i: number, state = "All") {
    history.pushState(null, "", "#" + routes[i]);
    go(i);
    setFilter(state);
    search("");
    setType("All");
    msg("");
    window.scrollTo(0, 0);
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    if (!edit || busy) return;
    setBusy(true);
    fail("");
    try {
      if ("title" in edit) {
        const item = {
          ...edit,
          price: edit.pricing === "Quote" ? null : edit.price,
        };
        if (item.pricing !== "Quote" && !item.price) {
          fail("Enter a price in rand.");
          return;
        }
        if (demo)
          setArt((old) => [item, ...old.filter((x) => x.id !== item.id)]);
        else {
          await setDoc(
            doc((await import("@/lib/firebase")).db, "artworks", item.id),
            {
              pricing: item.pricing,
              price: item.price,
              availability: item.availability,
              updated: serverTimestamp(),
            },
            { merge: true },
          );
        }
        msg(
          demo
            ? "Artwork saved for this preview."
            : "Price and availability saved.",
        );
      } else {
        if (demo)
          setRequests((old) => old.map((x) => (x.id === edit.id ? edit : x)));
        else
          await updateDoc(
            doc((await import("@/lib/firebase")).db, edit.kind, edit.id),
            {
              status: edit.status,
              notes: edit.notes,
              amount: edit.amount ?? null,
              paid: !!edit.paid,
              ...(edit.paid && edit.paidAt
                ? {}
                : { paidAt: edit.paid ? serverTimestamp() : null }),
              updatedAt: serverTimestamp(),
            },
          );
        msg("Request updated.");
      }
      show(null);
    } catch {
      fail("Save failed. Check access and connection, then try again.");
    } finally {
      setBusy(false);
    }
  }
  if (mode === "loading")
    return (
      <div className="desk login">
        <p>Checking access…</p>
      </div>
    );
  if (mode === "login")
    return (
      <div className="desk login">
        <section className="hero">
          {brand}
          <div>
            <small>4Ever Yung　 /　 Artist access</small>
            <h1>
              Behind the <br />
              gallery<span>.</span>
            </h1>
          </div>
        </section>
        <section className="gate">
          <form onSubmit={login}>
            <small>
              <LockKeyhole size={15} /> Private workspace
            </small>
            <h2>Welcome back</h2>
            <p>Sign in to manage your artwork and orders.</p>
            <label>
              Email
              <input
                autoComplete="username"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            <button type="button" className="link" onClick={reset}>
              Forgot password?
            </button>
            <button className="primary" disabled={busy}>
              Sign in <ArrowRight size={18} />
            </button>
            {notice && <p role="status">{notice}</p>}
            <a className="outline" href="?demo">
              Explore sample dashboard <ArrowUpRight size={16} />
            </a>
            <details>
              <summary>First-time Firebase setup</summary>
              <p>
                Enable Email/Password and add Percy in Firebase Authentication.
                Create an admins document named with his UID and set active to
                boolean true. Review and publish the{" "}
                <a href="/4ever-firestore.rules.txt" target="_blank">
                  Firestore rules
                </a>{" "}
                for everyung. Only the project owner should grant access.
              </p>
            </details>
          </form>
        </section>
      </div>
    );
  const available = art.filter((x) => x.availability === "Available").length;
  const fresh = requests.filter(
    (x) => x.kind === "orders" && !x.paid && x.status === "New",
  ).length;
  const commissions = requests.filter(
    (x) => x.kind === "customizations",
  ).length;
  const settled = requests.filter((x) => x.kind === "orders" && x.paid);

  const found = (s: string) => s.toLowerCase().includes(q.toLowerCase().trim());
  const pieces = art.filter(
    (x) =>
      (filter === "All" || x.availability === filter) &&
      found(x.title + " " + x.medium + " " + x.id),
  );
  const rows = requests.filter(
    (x) =>
      (filter === "All" || x.status === filter) &&
      (page === 0 ||
        (page === 4
          ? x.kind === "customizations"
          : x.kind === "orders" && !!x.paid === (page === 3))) &&
      (type === "All" || type === (x.intent ?? "Order")) &&
      found(
        (x.name ?? "") +
          " " +
          (x.email ?? "") +
          " " +
          x.summary +
          " " +
          x.id +
          " " +
          x.contact,
      ),
  );
  return (
    <div className="desk shellAdmin">
      <aside>
        {brand}
        <nav>
          {pages.map((title, i) => {
            const Icon = icons[i];
            return (
              <button
                key={title}
                aria-current={page === i ? "page" : undefined}
                onClick={() => navigate(i)}
              >
                <Icon size={19} />
                {title}
                {i === 2 && fresh > 0 && <b>{fresh}</b>}
              </button>
            );
          })}
        </nav>
        <div className="sideEnd">
          <a href="/artworks/" target="_blank">
            View catalogue <ArrowUpRight size={16} />
          </a>
          <button
            onClick={async () => {
              if (demo) location.assign("/admin/");
              else await signOut((await import("@/lib/firebase")).auth);
            }}
          >
            <LogOut size={16} />
            {demo ? "Exit preview" : "Sign out"}
          </button>
        </div>
      </aside>
      <main>
        <header>
          <div>
            <small>
              4Ever Yung　 /　 {demo ? "Sample workspace" : "Artist workspace"}
            </small>
            <h1>{page ? pages[page] : "Overview"}</h1>
          </div>
          <span className="liveMark">{demo ? "Demo" : "Percy Mathebula"}</span>
        </header>
        {demo && (
          <p className="banner">
            Preview only · Sample prices and orders. Changes reset on reload.
          </p>
        )}
        {notice && (
          <p role="status" className="banner">
            {notice}
          </p>
        )}
        {loading ? (
          <p>Loading records…</p>
        ) : (
          <>
            {page === 0 ? (
              <>
                <section className="stats">
                  {[
                    ["Available", available],
                    ["New orders", fresh],
                    ["Paid orders", settled.length],
                    ["Customisations", commissions],
                  ].map(([name, n], i) => (
                    <button
                      key={name}
                      onClick={() =>
                        navigate(
                          i + 1,
                          i === 0 ? "Available" : i === 1 ? "New" : "All",
                        )
                      }
                    >
                      <span>
                        {name}
                        <ArrowUpRight size={17} />
                      </span>
                      <strong>{n}</strong>
                    </button>
                  ))}
                </section>
                <div className="sectionHead">
                  <h2>Artwork shelf</h2>
                  <button onClick={() => navigate(1)}>
                    All artwork <ArrowRight size={16} />
                  </button>
                </div>
              </>
            ) : (
              <div className="tools">
                <label>
                  <Search size={18} />
                  <input
                    aria-label="Search"
                    placeholder={
                      page === 1
                        ? "Search artwork…"
                        : "Search orders or contact…"
                    }
                    value={q}
                    onChange={(e) => search(e.target.value)}
                  />
                </label>
                <select
                  aria-label="Status"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="All">All statuses</option>
                  {(page === 1 ? states : stages).map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
                {page === 2 && (
                  <select
                    aria-label="Type"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                  >
                    <option value="All">All types</option>
                    <option value="Order">Orders</option>
                    <option value="Quote">Quotes</option>
                  </select>
                )}
              </div>
            )}
            {page < 2 && (
              <section className="cards">
                {(page ? pieces : pieces.slice(0, 4)).map((x) => (
                  <button key={x.id} onClick={() => show(x)}>
                    <img src={x.image} alt="" loading="lazy" />
                    <div>
                      <Badge value={x.availability} />
                      <h3>{x.title}</h3>
                      <p>
                        {money(x.price)}
                        {x.pricing === "Both" ? " · Quotes welcome" : ""}
                      </p>
                    </div>
                  </button>
                ))}
                {!pieces.length && <p>No matching artwork.</p>}
              </section>
            )}
            {page !== 1 && (
              <>
                <div className="sectionHead">
                  <h2>
                    {page === 4
                      ? "Client briefs"
                      : page === 3
                        ? "Confirmed payments"
                        : page
                          ? "Awaiting payment"
                          : "Recent activity"}
                  </h2>
                  {!page && (
                    <button onClick={() => navigate(2)}>
                      All orders <ArrowRight size={16} />
                    </button>
                  )}
                </div>
                <section className="rows">
                  {(page ? rows : rows.slice(0, 5)).map((x) => (
                    <button key={x.kind + x.id} onClick={() => show(x)}>
                      <span>
                        {x.kind === "orders"
                          ? x.paid
                            ? "Paid · " + money(x.amount ?? null)
                            : (x.intent ?? "Order")
                          : "Customisation"}
                        <em>{date(x.date)}</em>
                      </span>
                      <span>
                        {x.name || x.contact}
                        <em>
                          {x.phone} · {x.summary}
                        </em>
                      </span>
                      <Badge value={x.status} />
                      <ChevronRight size={17} />
                    </button>
                  ))}
                  {!rows.length && <p>No matching requests.</p>}
                </section>
              </>
            )}
          </>
        )}
      </main>
      {edit && (
        <dialog
          ref={modal}
          aria-labelledby="edit-title"
          onCancel={(e) => {
            e.preventDefault();
            if (!busy) show(null);
          }}
        >
          <form onSubmit={save}>
            <header>
              <h2 id="edit-title">
                {"title" in edit
                  ? "Museum listing"
                  : edit.kind === "orders"
                    ? "Artwork order"
                    : "Customization"}
              </h2>
              <button
                type="button"
                aria-label="Close"
                disabled={busy}
                onClick={() => show(null)}
              >
                <X />
              </button>
            </header>
            {"title" in edit ? (
              <>
                <div className="artFocus">
                  <img src={edit.image} alt="" />
                  <div>
                    <small>
                      #{edit.id} · {edit.medium}
                    </small>
                    <h2>{edit.title}</h2>
                  </div>
                </div>
                <label>
                  Show on gallery cards
                  <select
                    value={edit.pricing}
                    onChange={(e) =>
                      select({
                        ...edit,
                        pricing: e.target.value as Piece["pricing"],
                      })
                    }
                  >
                    {pricingModes.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </label>
                <p>
                  {edit.pricing === "Both"
                    ? "Show the price and accept individual quotes."
                    : edit.pricing === "Quote"
                      ? "Visitors can request a quote without a listed price."
                      : "Visitors see the price in rand."}
                </p>
                <div className="pair">
                  <label>
                    Price (ZAR)
                    <input
                      type="number"
                      step=".01"
                      min="0.01"
                      disabled={edit.pricing === "Quote"}
                      required={edit.pricing !== "Quote"}
                      max="99999999"
                      placeholder="On request"
                      value={edit.price ?? ""}
                      onChange={(e) =>
                        select({
                          ...edit,
                          price:
                            e.target.value === ""
                              ? null
                              : Number(e.target.value),
                        })
                      }
                    />
                  </label>
                  <label>
                    Availability
                    <select
                      value={edit.availability}
                      onChange={(e) =>
                        select({
                          ...edit,
                          availability: e.target.value as Piece["availability"],
                        })
                      }
                    >
                      {states.map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                </div>
              </>
            ) : (
              <>
                <p>
                  {date(edit.date)} · #{edit.id}
                </p>
                <h2>{edit.name || edit.contact}</h2>
                <div className="clientLinks">
                  {edit.phone && (
                    <a href={"tel:" + edit.phone.replace(/[^0-9+]/g, "")}>
                      <Phone size={15} />
                      Call {edit.phone}
                    </a>
                  )}
                  {edit.email && (
                    <a
                      href={
                        "mailto:" +
                        encodeURIComponent(edit.email).replace("%40", "@")
                      }
                    >
                      {edit.email}
                    </a>
                  )}
                </div>
                <p className="brief">{edit.summary}</p>
                {edit.service && (
                  <p>
                    <b>{edit.service}</b> · {edit.idea}
                  </p>
                )}
                {edit.delivery && (
                  <p>
                    <b>{edit.delivery}</b> {edit.instructions}
                  </p>
                )}
                {edit.artworkId && (
                  <div className="artFocus">
                    <img
                      alt=""
                      src={"/museum/catalog/" + edit.artworkId + ".webp"}
                    />
                    <strong>
                      {originals.find((x) => x.id === edit.artworkId)?.title}
                    </strong>
                  </div>
                )}
                {edit.items?.map((x, i) => (
                  <div key={i} className="artFocus">
                    {originals.some((a) => a.id === x.id) && (
                      <img alt="" src={"/museum/catalog/" + x.id + ".webp"} />
                    )}
                    <span>
                      {x.title} · #{x.id}
                      <br />
                      {money(x.price)}
                    </span>
                  </div>
                ))}
                {edit.attachments?.map((x, i) => (
                  <button
                    className="fileLink"
                    type="button"
                    key={i}
                    onClick={async () => {
                      try {
                        await download(edit, i);
                      } catch {
                        fail(
                          "Could not download the complete reference. Try again.",
                        );
                      }
                    }}
                  >
                    <Download size={16} />
                    {x.name} · {Math.ceil(x.size / 1024)} KB
                  </button>
                ))}
                {!!edit.fileCount && !edit.attachments?.length && (
                  <p>{edit.fileCount} references shared separately</p>
                )}
                {edit.kind === "orders" && (
                  <p>
                    {edit.intent || "Order"} · Submitted subtotal{" "}
                    {money(edit.total ?? null)}. Verify the agreed amount
                    against your payment records.
                  </p>
                )}
                <label>
                  Agreed amount (ZAR)
                  <input
                    type="number"
                    required={edit.paid}
                    min=".01"
                    step=".01"
                    max="1500000000"
                    value={edit.amount ?? ""}
                    onChange={(e) =>
                      select({
                        ...edit,
                        amount: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                  />
                </label>
                {process.env.NEXT_PUBLIC_YOCO_ENABLED === "true" &&
                  !demo &&
                  edit.kind === "orders" &&
                  !edit.paid &&
                  !!edit.amount && (
                    <Invoice
                      key={edit.id + ":" + edit.amount}
                      id={edit.id}
                      amount={edit.amount}
                    />
                  )}
                {edit.kind === "orders" && (
                  <label>
                    Payment
                    <select
                      value={edit.paid ? "Paid" : "Pending"}
                      onChange={(e) =>
                        select({ ...edit, paid: e.target.value === "Paid" })
                      }
                    >
                      <option value="Pending">Awaiting payment</option>
                      <option value="Paid">
                        Paid · payment verified manually
                      </option>
                    </select>
                    {edit.paidAt && <small>Recorded {date(edit.paidAt)}</small>}
                  </label>
                )}
                <label>
                  {edit.kind === "orders" ? "Order status" : "Request status"}
                  <select
                    value={edit.status}
                    onChange={(e) =>
                      select({
                        ...edit,
                        status: e.target.value as RequestRow["status"],
                      })
                    }
                  >
                    {stages.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Private notes
                  <textarea
                    maxLength={2000}
                    rows={4}
                    value={edit.notes}
                    onChange={(e) => select({ ...edit, notes: e.target.value })}
                  />
                </label>
              </>
            )}
            {error && <p role="alert">{error}</p>}
            <button className="primary" disabled={busy}>
              <Check size={18} />
              {busy
                ? "Working…"
                : demo
                  ? "Save preview"
                  : "title" in edit
                    ? "Save listing"
                    : "Save changes"}
            </button>
          </form>
        </dialog>
      )}
    </div>
  );
}

function Invoice({ id, amount }: { id: string; amount: number }) {
  const [link, set] = useState(""),
    [message, say] = useState("");
  async function generate() {
    say("Preparing link…");
    try {
      const [{ auth }, { getFunctions, httpsCallable }] = await Promise.all([
        import("@/lib/firebase"),
        import("firebase/functions"),
      ]);
      const call = httpsCallable<
        { id: string; amount: number },
        { link: string }
      >(getFunctions(auth.app), "invoice");
      set((await call({ id, amount })).data.link);
      say("");
    } catch {
      say(
        "Could not create a link. Save the agreed total and check the Yoco connection.",
      );
    }
  }
  return (
    <div>
      <p>
        Confirm availability and include delivery before creating a link. This
        locks the agreed total and payment status.
      </p>
      {link ? (
        <label>
          Share this payment link
          <input readOnly value={link} onFocus={(e) => e.target.select()} />
        </label>
      ) : (
        <button
          type="button"
          disabled={message === "Preparing link…"}
          onClick={generate}
        >
          Create Yoco link · {money(amount)}
        </button>
      )}
      <p role="status">{message}</p>
    </div>
  );
}
