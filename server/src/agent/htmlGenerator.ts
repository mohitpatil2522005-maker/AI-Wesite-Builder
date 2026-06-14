import type { WebsiteSpec } from "../types.js";

/**
 * STEP 3 of the agent loop: "Write the code".
 *
 * Produces a single, self-contained, ANIMATED HTML document from a spec.
 * Everything (CSS + a tiny scroll-reveal script) is inlined so the result
 * can be deployed/served as one file with no build step.
 *
 * This is deterministic (no AI needed) which makes the prototype reliable.
 * You can later swap this for an AI-written version using `aiClient`.
 */

/* ----------------------------- colour helpers ---------------------------- */

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function shade(hex: string, percent: number): string {
  const [r, g, b] = hexToRgb(hex);
  const mix = (c: number) =>
    percent >= 0
      ? Math.round(c + (255 - c) * (percent / 100))
      : Math.round(c * (1 + percent / 100));
  const toHex = (n: number) => mix(n).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function palette(spec: WebsiteSpec) {
  const primary = spec.primaryColor;
  return {
    primary,
    primaryDark: shade(primary, -25),
    primaryLight: shade(primary, 40),
    isDark: spec.theme === "dark" || spec.theme === "black",
  };
}

/* ------------------------------- sections -------------------------------- */

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Section wrapper that handles alternating backgrounds */
function section(id: string, title: string, inner: string, isAlt: boolean): string {
  const altClass = isAlt ? " alt" : "";
  return `<section id="${id}" class="block${altClass}"><div class="inner"><h2 class="section-title">${title}</h2>${inner}</div></section>`;
}

function nav(spec: WebsiteSpec): string {
  const links = spec.sections
    .filter((s) => !["hero", "footer"].includes(s))
    .map((s) => `<a href="#${s}">${cap(s)}</a>`)
    .join("");
  return `
  <header class="nav reveal">
    <div class="brand">${escapeHtml(spec.name)}</div>
    <nav>${links}</nav>
    ${spec.features.includes("Add to cart")
      ? `<button class="btn btn-sm cart-btn">Cart (<span id="cart-count">0</span>)</button>`
      : `<a class="btn btn-sm" href="#contact">Get started</a>`}
  </header>`;
}

function hero(spec: WebsiteSpec): string {
  return `
  <section id="hero" class="hero">
    <div class="hero-inner reveal">
      <span class="badge">${escapeHtml(spec.theme)} theme</span>
      <h1>${escapeHtml(spec.name)}</h1>
      <p class="lead">${escapeHtml(spec.summary)}</p>
      <div class="hero-actions">
        <a class="btn" href="#${spec.sections.includes("menu") ? "menu" : "contact"}">Explore</a>
        <a class="btn btn-ghost" href="#contact">Contact</a>
      </div>
    </div>
    <div class="hero-orb"></div>
  </section>`;
}

function features(isAlt: boolean): string {
  const items = [
    ["⚡", "Fast", "Loads instantly with optimised, lightweight code."],
    ["🎨", "Beautiful", "Polished, animated design out of the box."],
    ["📱", "Responsive", "Looks great on phones, tablets and desktops."],
  ];
  return section(
    "features",
    "Why choose us",
    `<div class="grid grid-3">${items
      .map(
        ([icon, title, text], i) =>
          `<div class="card reveal" style="--d:${i * 0.1}s">` +
          `<div class="icon">${icon}</div><h3>${title}</h3><p>${text}</p>` +
          `</div>`
      )
      .join("")}</div>`,
    isAlt
  );
}

function menu(spec: WebsiteSpec, isAlt: boolean): string {
  const products = [
    ["Signature Special", "$12", "Our most loved pick, made fresh daily."],
    ["House Favourite", "$9", "A timeless classic everybody enjoys."],
    ["Chef's Choice", "$15", "Hand-crafted with premium ingredients."],
    ["Daily Deal", "$7", "Great value, available all day long."],
  ];
  const canCart = spec.features.includes("Add to cart");
  return section(
    "menu",
    "Our Menu",
    `<div class="grid grid-2">${products
      .map(
        ([name, price, desc], i) =>
          `<div class="card product reveal" style="--d:${i * 0.08}s">` +
          `<div class="product-img"></div>` +
          `<div class="product-body">` +
          `<div class="product-row"><h3>${name}</h3><span class="price">${price}</span></div>` +
          `<p>${desc}</p>` +
          `${canCart ? `<button class="btn btn-sm add-cart">Add to cart</button>` : ""}` +
          `</div></div>`
      )
      .join("")}</div>`,
    isAlt
  );
}

function gallery(isAlt: boolean): string {
  return section(
    "gallery",
    "Gallery",
    `<div class="grid grid-3 gallery">${Array.from({ length: 6 })
      .map((_, i) => `<div class="tile reveal" style="--d:${i * 0.06}s"></div>`)
      .join("")}</div>`,
    isAlt
  );
}

function pricing(isAlt: boolean): string {
  const plans = [
    ["Starter", "$0", ["1 project", "Community support", "Basic templates"]],
    ["Pro", "$19", ["Unlimited projects", "Priority support", "Premium templates"]],
    ["Business", "$49", ["Everything in Pro", "Team seats", "Custom domain"]],
  ];
  return section(
    "pricing",
    "Pricing",
    `<div class="grid grid-3">${plans
      .map(
        ([name, price, feats], i) =>
          `<div class="card price-card ${i === 1 ? "highlight" : ""} reveal" style="--d:${i * 0.1}s">` +
          `<h3>${name}</h3>` +
          `<div class="big-price">${price}<span>/mo</span></div>` +
          `<ul>${(feats as string[]).map((f) => `<li>${f}</li>`).join("")}</ul>` +
          `<button class="btn btn-block">Choose ${name}</button>` +
          `</div>`
      )
      .join("")}</div>`,
    isAlt
  );
}

function testimonials(isAlt: boolean): string {
  const quotes = [
    ["\"Absolutely stunning result in seconds.\"", "Alex P."],
    ["\"Saved us weeks of design work.\"", "Jordan M."],
    ["\"The animations feel so premium.\"", "Sam K."],
  ];
  return section(
    "testimonials",
    "What people say",
    `<div class="grid grid-3">${quotes
      .map(
        ([q, who], i) =>
          `<blockquote class="card reveal" style="--d:${i * 0.1}s">` +
          `<p>${q}</p><cite>— ${who}</cite>` +
          `</blockquote>`
      )
      .join("")}</div>`,
    isAlt
  );
}

function cart(isAlt: boolean): string {
  return section(
    "cart",
    "Your Cart",
    `<div class="card cart-box reveal">
       <p id="cart-msg">Your cart is empty. Add some items above!</p>
       <button class="btn btn-block">Checkout</button>
     </div>`,
    isAlt
  );
}

function contact(isAlt: boolean): string {
  return section(
    "contact",
    "Get in touch",
    `<form class="card form reveal" onsubmit="event.preventDefault(); this.reset(); alert('Thanks! We will be in touch.');">` +
      `<input type="text" placeholder="Your name" required />` +
      `<input type="email" placeholder="Your email" required />` +
      `<textarea placeholder="Your message" rows="4" required></textarea>` +
      `<button class="btn btn-block" type="submit">Send message</button>` +
      `</form>`,
    isAlt
  );
}

function footer(spec: WebsiteSpec): string {
  return `
  <footer class="footer reveal">
    <div class="brand">${escapeHtml(spec.name)}</div>
    <p>© ${new Date().getFullYear()} ${escapeHtml(spec.name)}. Generated by AI Website Builder.</p>
  </footer>`;
}

/* ------------------------------- assembly -------------------------------- */

function styles(spec: WebsiteSpec): string {
  const p = palette(spec);
  const pageBg = p.isDark ? "#0b1020" : "#ffffff";
  const surface = p.isDark ? "#141a2e" : "#ffffff";
  const text = p.isDark ? "#e5e7eb" : "#1f2937";
  const muted = p.isDark ? "#9aa4b2" : "#6b7280";
  const border = p.isDark ? "#26304a" : "#e5e7eb";
  const sectionBg = p.isDark ? "#0f1424" : "#f9fafb";

  return `
  :root{
    --primary:${p.primary};--primary-dark:${p.primaryDark};--primary-light:${p.primaryLight};
    --bg:${pageBg};--surface:${surface};--text:${text};--muted:${muted};--border:${border};--section:${sectionBg};
  }
  *{box-sizing:border-box;margin:0;padding:0}
  html{scroll-behavior:smooth}
  body{font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:var(--bg);color:var(--text);line-height:1.6}
  a{color:inherit;text-decoration:none}
  .btn{display:inline-flex;align-items:center;justify-content:center;gap:.4rem;background:var(--primary);color:#fff;padding:.7rem 1.4rem;border:none;border-radius:.6rem;font-weight:600;cursor:pointer;transition:transform .15s ease,box-shadow .2s ease,background .2s}
  .btn:hover{transform:translateY(-2px);box-shadow:0 10px 20px -8px var(--primary);background:var(--primary-dark)}
  .btn-sm{padding:.45rem .9rem;font-size:.85rem}
  .btn-ghost{background:transparent;color:var(--text);border:1px solid var(--border)}
  .btn-ghost:hover{background:var(--section);box-shadow:none}
  .btn-block{width:100%}
  .nav{position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:1.5rem;padding:1rem 2rem;background:color-mix(in srgb,var(--bg) 85%,transparent);backdrop-filter:blur(10px);border-bottom:1px solid var(--border)}
  .brand{font-weight:800;font-size:1.25rem;color:var(--primary)}
  .nav nav{display:flex;gap:1.2rem;margin-left:auto;flex-wrap:wrap}
  .nav nav a{color:var(--muted);font-weight:500;transition:color .2s}
  .nav nav a:hover{color:var(--primary)}
  .hero{position:relative;overflow:hidden;text-align:center;padding:7rem 1.5rem 6rem;background:radial-gradient(1200px 500px at 50% -10%,color-mix(in srgb,var(--primary) 22%,transparent),transparent)}
  .hero-inner{max-width:760px;margin:0 auto;position:relative;z-index:2}
  .badge{display:inline-block;padding:.3rem .9rem;border-radius:999px;background:color-mix(in srgb,var(--primary) 15%,transparent);color:var(--primary);font-size:.8rem;font-weight:600;text-transform:capitalize;margin-bottom:1.2rem}
  .hero h1{font-size:clamp(2.5rem,6vw,4rem);line-height:1.05;letter-spacing:-.03em;margin-bottom:1rem}
  .lead{font-size:1.2rem;color:var(--muted);margin-bottom:2rem}
  .hero-actions{display:flex;gap:1rem;justify-content:center;flex-wrap:wrap}
  .hero-orb{position:absolute;width:480px;height:480px;border-radius:50%;background:radial-gradient(circle,var(--primary),transparent 70%);opacity:.25;top:-160px;right:-120px;filter:blur(20px);animation:float 8s ease-in-out infinite}
  @keyframes float{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(30px) scale(1.08)}}
  section.block{padding:5rem 1.5rem;max-width:1100px;margin:0 auto}
  section.alt{background:var(--section);max-width:none}
  section.alt > .inner{max-width:1100px;margin:0 auto}
  .section-title{text-align:center;font-size:2rem;letter-spacing:-.02em;margin-bottom:2.5rem}
  .grid{display:grid;gap:1.5rem}
  .grid-2{grid-template-columns:repeat(auto-fit,minmax(280px,1fr))}
  .grid-3{grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
  .card{background:var(--surface);border:1px solid var(--border);border-radius:1rem;padding:1.6rem;transition:transform .2s ease,box-shadow .25s ease}
  .card:hover{transform:translateY(-4px);box-shadow:0 20px 40px -24px rgba(0,0,0,.4)}
  .icon{font-size:1.8rem;margin-bottom:.6rem}
  .card h3{margin-bottom:.4rem}
  .card p{color:var(--muted)}
  .product{padding:0;overflow:hidden}
  .product-img{height:150px;background:linear-gradient(135deg,var(--primary),var(--primary-light))}
  .product-body{padding:1.3rem}
  .product-row{display:flex;justify-content:space-between;align-items:center;margin-bottom:.3rem}
  .price{font-weight:700;color:var(--primary)}
  .gallery .tile{height:170px;border-radius:1rem;background:linear-gradient(135deg,var(--primary),var(--primary-light));opacity:.85;transition:transform .3s}
  .gallery .tile:hover{transform:scale(1.04);opacity:1}
  .price-card{text-align:center}
  .price-card.highlight{border-color:var(--primary);box-shadow:0 20px 50px -28px var(--primary);transform:translateY(-6px)}
  .big-price{font-size:2.4rem;font-weight:800;color:var(--primary);margin:.6rem 0 1rem}
  .big-price span{font-size:1rem;color:var(--muted);font-weight:500}
  .price-card ul{list-style:none;margin-bottom:1.4rem}
  .price-card li{padding:.4rem 0;color:var(--muted);border-bottom:1px solid var(--border)}
  blockquote cite{display:block;margin-top:1rem;color:var(--primary);font-style:normal;font-weight:600}
  .form{display:flex;flex-direction:column;gap:1rem;max-width:520px;margin:0 auto}
  .form input,.form textarea{background:var(--bg);border:1px solid var(--border);border-radius:.6rem;padding:.8rem 1rem;color:var(--text);font:inherit}
  .form input:focus,.form textarea:focus{outline:2px solid var(--primary);border-color:transparent}
  .cart-box{max-width:520px;margin:0 auto;text-align:center}
  .footer{text-align:center;padding:3rem 1.5rem;border-top:1px solid var(--border);color:var(--muted)}
  .footer .brand{margin-bottom:.5rem}
  .reveal{opacity:0;transform:translateY(24px);transition:opacity .6s ease,transform .6s ease;transition-delay:var(--d,0s)}
  .reveal.in{opacity:1;transform:none}
  @media (max-width:640px){.nav{padding:.8rem 1rem}.nav nav{display:none}}`;
}

function script(): string {
  return `
  const io=new IntersectionObserver((es)=>{es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15});
  document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
  let count=0;const badge=document.getElementById('cart-count');const msg=document.getElementById('cart-msg');
  document.querySelectorAll('.add-cart').forEach(b=>b.addEventListener('click',()=>{count++;if(badge)badge.textContent=count;if(msg)msg.textContent=count+' item(s) in your cart.';b.textContent='Added ✓';setTimeout(()=>b.textContent='Add to cart',1000)}));`;
}

export function generateHtml(spec: WebsiteSpec): string {
  let alt = false;
  let altIndex = 0;

  const body = spec.sections
    .map((name) => {
      if (name === "hero") return hero(spec);
      if (name === "footer") return footer(spec);

      const isAlt = altIndex % 2 === 1;
      altIndex++;

      switch (name) {
        case "features":
          return features(isAlt);
        case "menu":
          return menu(spec, isAlt);
        case "gallery":
          return gallery(isAlt);
        case "pricing":
          return pricing(isAlt);
        case "testimonials":
          return testimonials(isAlt);
        case "cart":
          return cart(isAlt);
        case "contact":
          return contact(isAlt);
        default:
          return "";
      }
    })
    .join("\n");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(spec.name)}</title>
<style>${styles(spec)}</style>
</head>
<body>
${nav(spec)}
${body}
<script>${script()}</script>
</body>
</html>`;
}