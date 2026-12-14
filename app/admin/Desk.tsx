"use client";
import { useState, useEffect, useRef, type FormEvent } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  GalleryVerticalEnd,
  LayoutDashboard,
  ClipboardList,
  Plus,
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

const pages = ["Overview", "Artworks", "Orders"];
const icons = [LayoutDashboard, GalleryVerticalEnd, ClipboardList];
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
    "Botanical portraits · #6175",
    "A custom pair of white sneakers with blue flowers.",
    "Wildlife studies · #6180",
    "A mural for a reading room.",
    "Painted slip-ons · #6184",
  ].map((summary, i): RequestRow => ({
    summary,
    id: "sample-00" + (i + 1),
    contact: "sample" + (i + 1) + "@example.invalid",
    date: Date.now() - i * 86400000,
    status: stages[Math.max(0, i - 1)],
    kind: i % 2 ? "customizations" : "orders",
    fileCount: i % 2,
    notes: "",
  }));
}
async function resize(file: File) {
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
    file.size > 20 * 1024 * 1024
  )
    throw Error();
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  try {
    for (const size of [1800, 1440, 1080, 800]) {
      const ratio = Math.min(1, size / Math.max(image.width, image.height));
      canvas.width = Math.max(1, Math.round(image.width * ratio));
      canvas.height = Math.max(1, Math.round(image.height * ratio));
      canvas
        .getContext("2d")!
        .drawImage(image, 0, 0, canvas.width, canvas.height);
      const url = canvas.toDataURL("image/webp", 0.86);
      if (url.startsWith("data:image/webp") && url.length <= 800000) return url;
    }
    throw Error();
  } finally {
    image.close();
  }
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
    if (new URLSearchParams(location.search).has("demo")) {
      setArt(
        originals.map((p, i) => ({
          ...p,
          price: i % 4 ? 800 + 150 * i : null,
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
    go(i);
    setFilter(state);
    search("");
    setType("All");
    msg("");
    window.scrollTo(0, 0);
  }
  function add() {
    show({
      id: "",
      title: "",
      medium: "",
      note: "",
      image: "",
      availability: "Available",
      price: null,
    });
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    if (!edit || busy) return;
    setBusy(true);
    fail("");
    try {
      if ("title" in edit) {
        if (!edit.title.trim() || !edit.medium.trim() || !edit.image) {
          fail("Add a photo, title and medium.");
          return;
        }
        const item = {
          ...edit,
          id: edit.id || crypto.randomUUID(),
          title: edit.title.trim(),
          medium: edit.medium.trim(),
          updated: Date.now(),
        };
        if (demo)
          setArt((old) => [item, ...old.filter((x) => x.id !== item.id)]);
        else {
          const { id, ...data } = item;
          await setDoc(
            doc((await import("@/lib/firebase")).db, "artworks", id),
            data,
          );
        }
        msg(demo ? "Artwork saved for this preview." : "Artwork published.");
      } else {
        if (demo)
          setRequests((old) => old.map((x) => (x.id === edit.id ? edit : x)));
        else
          await updateDoc(
            doc((await import("@/lib/firebase")).db, edit.kind, edit.id),
            {
              status: edit.status,
              notes: edit.notes,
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
  const fresh = requests.filter((x) => x.status === "New").length;
  const found = (s: string) => s.toLowerCase().includes(q.toLowerCase().trim());
  const pieces = art.filter(
    (x) =>
      (filter === "All" || x.availability === filter) &&
      found(x.title + " " + x.medium + " " + x.id),
  );
  const rows = requests.filter(
    (x) =>
      (filter === "All" || x.status === filter) &&
      (type === "All" || type === x.kind) &&
      found(x.summary + " " + x.id + " " + x.contact),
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
          <button className="primary" onClick={add}>
            <Plus size={19} />
            Add artwork
          </button>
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
                    ["Artworks", art.length],
                    ["Available", available],
                    ["New requests", fresh],
                    [
                      "In progress",
                      requests.filter((x) => x.status === "In progress").length,
                    ],
                  ].map(([name, n], i) => (
                    <button
                      key={name}
                      onClick={() =>
                        navigate(
                          i < 2 ? 1 : 2,
                          ["All", "Available", "New", "In progress"][i],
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
                    <option value="orders">Orders</option>
                    <option value="customizations">Customization</option>
                  </select>
                )}
              </div>
            )}
            {page !== 2 && (
              <section className="cards">
                {(page ? pieces : pieces.slice(0, 4)).map((x) => (
                  <button key={x.id} onClick={() => show(x)}>
                    <img src={x.image} alt="" loading="lazy" />
                    <div>
                      <Badge value={x.availability} />
                      <h3>{x.title}</h3>
                      <p>{money(x.price)}</p>
                    </div>
                  </button>
                ))}
                {!pieces.length && <p>No matching artwork.</p>}
              </section>
            )}
            {page !== 1 && (
              <>
                <div className="sectionHead">
                  <h2>{page ? "Requests" : "Recent requests"}</h2>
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
                          ? "Artwork order"
                          : "Customization"}
                        <em>{date(x.date)}</em>
                      </span>
                      <span>
                        {x.contact}
                        <em>{x.summary}</em>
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
                  ? edit.id
                    ? "Edit artwork"
                    : "Add artwork"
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
                <label className="drop">
                  {edit.image ? (
                    <img src={edit.image} alt="Artwork preview" />
                  ) : (
                    <ImagePlus size={34} />
                  )}
                  <span>
                    <Upload size={16} />
                    {edit.image ? "Replace image" : "Choose image"}
                  </span>
                  <input
                    type="file"
                    aria-label="Artwork image"
                    disabled={busy}
                    accept="image/webp,image/png,image/jpeg"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setBusy(true);
                      fail("");
                      try {
                        const image = await resize(file);
                        select((old) =>
                          old && "title" in old ? { ...old, image } : old,
                        );
                      } catch {
                        fail("Choose a JPEG, PNG or WebP up to 20 MB.");
                      } finally {
                        setBusy(false);
                      }
                    }}
                  />
                </label>
                <p>
                  JPEG, PNG or WebP up to 20 MB. A web-sized copy is published
                  in the catalogue.
                </p>
                <label>
                  Title
                  <input
                    required
                    maxLength={120}
                    value={edit.title}
                    onChange={(e) => select({ ...edit, title: e.target.value })}
                  />
                </label>
                <label>
                  Medium
                  <input
                    required
                    placeholder="e.g. Acrylic on canvas"
                    maxLength={80}
                    value={edit.medium}
                    onChange={(e) =>
                      select({ ...edit, medium: e.target.value })
                    }
                  />
                </label>
                <div className="pair">
                  <label>
                    Price (ZAR)
                    <input
                      type="number"
                      step=".01"
                      min="0"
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
                <label>
                  Description
                  <textarea
                    maxLength={1500}
                    rows={3}
                    value={edit.note}
                    onChange={(e) => select({ ...edit, note: e.target.value })}
                  />
                </label>
              </>
            ) : (
              <>
                <p>
                  {date(edit.date)} · #{edit.id}
                </p>
                <strong>{edit.contact}</strong>
                <p className="brief">{edit.summary}</p>
                <p>
                  {edit.fileCount} reference files selected · Shared separately
                </p>
                <label>
                  Order status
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
                    ? "Publish artwork"
                    : "Save changes"}
            </button>
          </form>
        </dialog>
      )}
    </div>
  );
}
