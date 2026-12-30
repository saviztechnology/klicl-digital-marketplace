
import Link from "next/link";
import Navbar from "./components/Navbar";
import QuoteGateway from "./components/QuoteGateway";
import ProductMarquee from "./components/ProductMarquee";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">

      {/* NAVIGATION */}
      <Navbar />

      {/* HERO */}
      <section className="relative min-h-[680px] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: "url('/images/leather.jpg')" }}
        />

        <div
          className="absolute inset-0 bg-cover bg-center opacity-85"
          style={{ backgroundImage: "url('/images/factory.jpg')" }}
        />

        <div className="absolute inset-0 bg-[#241812]/45" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#241812]/95 via-[#241812]/65 to-transparent" />

        <div className="relative z-10 mx-auto flex min-h-[680px] max-w-7xl items-center px-6 py-20">
          <div className="max-w-3xl text-white">
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.3em] text-[#d8b08a]">
              Made in Tanzania
            </p>

            <h2 className="text-5xl font-bold leading-tight md:text-7xl">
              Leather &amp; Footwear
              <span className="block text-[#d8b08a]">
                Built for Business.
              </span>
            </h2>

            <p className="mt-7 max-w-xl text-base leading-8 text-white/80">
              From quality leather to purpose-built footwear, KLICL
              delivers manufacturing solutions for schools, businesses,
              institutions and bulk buyers.
            </p>

            <div className="mt-9 flex flex-wrap gap-4"></div>

            <div className="mt-12 flex flex-wrap gap-8 border-t border-white/20 pt-7">
              <div>
                <p className="text-base font-bold">Tanzania</p>
                <p className="text-sm text-white/60">Manufacturing</p>
              </div>

              <div>
                <p className="text-base font-bold">B2B</p>
                <p className="text-sm text-white/60">Bulk Supply</p>
              </div>

              <div>
                <p className="text-base font-bold">Custom</p>
                <p className="text-sm text-white/60">Manufacturing</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WHAT DO YOU NEED? */}
      <section className="bg-white px-6 py-24 overflow-hidden">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#8a5a35]">
            Featured Products
          </p>

          <div className="flex items-end justify-between gap-6">
            <div>
              <h2 className="mt-3 text-4xl font-bold md:text-5xl">
                What do you need?
              </h2>

              <p className="mt-4 max-w-2xl text-sm leading-6 text-[#6b5548]">
                Explore selected KLICL products, crafted from quality leather
                and designed for everyday use, business and professional needs.
              </p>
            </div>
          </div>

          {/* PRODUCT SLIDER */}
          <div className="relative mt-14">
            <ProductMarquee />
          </div>
        </div>
      </section>

      {/* KLICL TANNERY */}
      <section className="bg-[#f5f1eb] px-6 py-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#8a5a35]">
              KLICL Tannery
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#241812] md:text-4xl">
              Where quality leather begins.
            </h2>
          </div>

          {/* TANNERY FEATURE CARD */}
          <div className="group relative min-h-[390px] overflow-hidden bg-[#241812]">
            <img
              src="/images/tannery-card.jpg"
              alt="KLICL Tannery"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-r from-[#241812]/55 via-[#241812]/25 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#241812]/45 via-transparent to-transparent" />

            <div className="relative flex min-h-[390px] max-w-2xl flex-col justify-end p-7 md:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#d8b08a]">
                Leather Manufacturing
              </p>

              <h3 className="mt-3 text-3xl font-bold leading-tight text-white md:text-4xl">
                Quality leather.
                <br />
                Built from the source.
              </h3>

              <p className="mt-4 max-w-xl text-sm leading-7 text-white/75 md:text-base">
                At KLICL, quality begins at the tannery. Through careful selection,
                processing, skilled craftsmanship and consistent quality
                control, we transform hides and skins into leather made
                for demanding footwear, leather articles and industrial
                applications.
              </p>

              <p className="mt-3 max-w-xl text-sm leading-6 text-white/60">
                Discover the processes, capabilities and standards behind
                KLICL leather.
              </p>

              <div className="mt-6">
                <Link
                  href="/tannery"
                  className="inline-flex items-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#241812] transition hover:bg-[#ead8c8]"
                >
                  Explore Our Tannery →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCT MARKETPLACE — DETAILS */}
      <section
        id="marketplace"
        className="bg-[#f5f1eb] px-6 py-20"
      >
        <div className="mx-auto max-w-7xl">
          {/* SECTION HEADER */}
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#8a5a35]">
                Product Marketplace
              </p>

              <h2 className="mt-3 max-w-2xl text-4xl font-bold tracking-tight text-[#241812] md:text-5xl">
                Products built for
                <br />
                real-world performance.
              </h2>
            </div>

            <p className="max-w-md text-sm leading-7 text-[#6b5548]">
              Explore KLICL footwear, leather, leather articles and sole
              solutions for individuals, schools, businesses and institutions.
            </p>
          </div>

          {/* PRODUCT CARDS */}
          <div className="mt-10 space-y-5">

            {/* 01 — MILITARY BOOTS */}
            <div className="group grid !min-h-[270px] overflow-hidden rounded-[1.5rem] bg-[#241812] text-white shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl md:grid-cols-2">
              <div className="relative !min-h-[270px] overflow-hidden bg-[#5b3825]">
                <img
                  src="/images/defence.jpg"
                  alt="KLICL Military and Paramillitary boots"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/5" />
              </div>

              <div className="flex !min-h-[270px] flex-col p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#d8b08a]">
                    01 / Footwear
                  </p>

                  <h3 className="mt-2 text-xl font-bold">
                    Military and Paramillitary boots
                  </h3>

                  <p className="mt-3 max-w-lg text-sm leading-6 text-white/60">
                    Purpose-built footwear for Defence, Security and
                    Institutional requirements.
                  </p>
                </div>

                <div className="mt-auto flex items-center gap-2 pt-4">
                  <Link
                    href="/products/defence-footwear"
                    className="rounded-lg bg-[#241812] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#5b3825]"
                  >
                    View military boots →
                  </Link>
                </div>
              </div>
            </div>

            {/* 02 — SCHOOL SHOES */}
            <div className="group grid !min-h-[270px] overflow-hidden rounded-[1.5rem] bg-white text-[#241812] shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl md:grid-cols-2">
              <div className="flex !min-h-[270px] flex-col p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a35]">
                    02 / Footwear
                  </p>

                  <h3 className="mt-2 text-xl font-bold">
                    School Shoes
                  </h3>

                  <p className="mt-3 max-w-lg text-sm leading-6 text-[#6b5548]">
                    Durable and comfortable footwear designed for
                    students, schools and institutional buyers.
                  </p>
                </div>

                <div className="mt-auto flex items-center gap-2 pt-4">
                  <Link
                    href="/products/school-shoes"
                    className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#241812] transition hover:bg-[#ead8c8]"
                  >
                    View School Shoes →
                  </Link>
                </div>
              </div>

              <div className="relative !min-h-[270px] overflow-hidden bg-[#e6d8ca]">
                <img
                  src="/images/school-shoes.jpg"
                  alt="KLICL School Shoes"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
              </div>
            </div>

            {/* 03 — SAFETY FOOTWEAR */}
            <div className="group grid !min-h-[270px] overflow-hidden rounded-[1.5rem] bg-[#8a5a35] text-white shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl md:grid-cols-2">
              <div className="relative !min-h-[270px] overflow-hidden bg-[#6f452b]">
                <img
                  src="/images/safety-boots.jpg"
                  alt="KLICL Safety Footwear"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
              </div>

              <div className="flex !min-h-[270px] flex-col p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#f2d7bb]">
                    03 / Footwear
                  </p>

                  <h3 className="mt-2 text-xl font-bold">
                    Safety Footwear
                  </h3>

                  <p className="mt-3 max-w-lg text-sm leading-6 text-white/70">
                    Protective footwear designed for demanding industrial
                    and workplace environments.
                  </p>
                </div>

                <div className="mt-auto flex items-center gap-2 pt-4">
                  <Link
                    href="/products/safety-footwear"
                    className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#241812] transition hover:bg-[#ead8c8]"
                  >
                    View Safety Footwear →
                  </Link>
                </div>
              </div>
            </div>

            {/* 04 — CIVILIAN SHOES */}
            <div className="group grid !min-h-[270px] overflow-hidden rounded-[1.5rem] bg-[#5b3825] text-white shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl md:grid-cols-2">
              <div className="flex !min-h-[270px] flex-col p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#d8b08a]">
                    04 / Footwear
                  </p>

                  <h3 className="mt-2 text-xl font-bold">
                    Civilian Shoes
                  </h3>

                  <p className="mt-3 max-w-lg text-sm leading-6 text-white/70">
                    Modern everyday and professional footwear for
                    men and women.
                  </p>
                </div>

                <div className="mt-auto flex items-center gap-2 pt-4">
                  <Link
                    href="/products/civilian-shoes"
                    className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#241812] transition hover:bg-[#ead8c8]"
                  >
                    View Civilian Shoes →
                  </Link>
                </div>
              </div>

              <div className="relative !min-h-[270px] overflow-hidden bg-[#75492e]">
                <img
                  src="/images/civilian-shoes.jpg"
                  alt="KLICL Civilian Shoes"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
              </div>
            </div>

            {/* 05 — LEATHER */}
            <div
              id="leather-product"
              className="group grid !min-h-[270px] overflow-hidden rounded-[1.5rem] bg-[#241812] text-white shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl md:grid-cols-2"
            >
              <div className="relative !min-h-[270px] overflow-hidden bg-[#3a281e]">
                <img
                  src="/images/leather2.jpg"
                  alt="KLICL Leather"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/5" />
              </div>

              <div className="flex !min-h-[270px] flex-col p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#d8b08a]">
                    05 / Materials
                  </p>

                  <h3 className="mt-2 text-xl font-bold">
                    Leather
                  </h3>

                  <p className="mt-3 max-w-lg text-sm leading-6 text-white/60">
                    Quality leather materials for footwear, bags, belts,
                    furniture and other applications.
                  </p>
                </div>

                <div className="mt-auto flex items-center gap-2 pt-4">
                  <Link
                    href="/products/leather"
                    className="rounded-lg bg-[#241812] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#5b3825]"
                  >
                    View Leather →
                  </Link>
                </div>
              </div>
            </div>

            {/* 06 — LEATHER ARTICLES */}
            <div className="group grid !min-h-[270px] overflow-hidden rounded-[1.5rem] bg-white text-[#241812] shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl md:grid-cols-2">
              <div className="flex !min-h-[270px] flex-col p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a35]">
                    06 / Finished Products
                  </p>

                  <h3 className="mt-2 text-xl font-bold">
                    Leather Articles
                  </h3>

                  <p className="mt-3 max-w-lg text-sm leading-6 text-[#6b5548]">
                    Finished leather products including bags, belts,
                    wallets and other leather articles.
                  </p>
                </div>

                <div className="mt-auto flex items-center gap-2 pt-4">
                  <Link
                    href="/products/leather-articles"
                    className="rounded-lg bg-[#241812] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#5b3825]"
                  >
                    View leather articles →
                  </Link>
                </div>
              </div>

              <div className="relative !min-h-[270px] overflow-hidden bg-[#e6d8ca]">
                <img
                  src="/images/leather-articles.jpg"
                  alt="KLICL Leather Articles"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
              </div>
            </div>

            {/* 07 — SLIPPERS */}
            <div className="group grid !min-h-[270px] overflow-hidden rounded-[1.5rem] bg-[#5b3825] text-white shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl md:grid-cols-2">
              <div className="flex !min-h-[270px] flex-col p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#d8b08a]">
                    07 / Footwear
                  </p>

                  <h3 className="mt-2 text-xl font-bold">
                    Slippers
                  </h3>

                  <p className="mt-3 max-w-lg text-sm leading-6 text-white/70">
                    Comfortable and stylish slippers designed for
                    everyday use, casual wear and home comfort.
                  </p>
                </div>

                <div className="mt-auto flex items-center gap-2 pt-4">
                  <Link
                    href="/products/slippers"
                    className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#241812] transition hover:bg-[#ead8c8]"
                  >
                    View slippers →
                  </Link>
                </div>
              </div>

              <div className="relative !min-h-[270px] overflow-hidden bg-[#75492e]">
                <img
                  src="/images/slippers.jpg"
                  alt="KLICL Slippers"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
              </div>
            </div>

            {/* 08 — SOLES */}
            <div className="group grid !min-h-[270px] overflow-hidden rounded-[1.5rem] bg-[#8a5a35] text-white shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl md:grid-cols-2">
              <div className="relative !min-h-[270px] overflow-hidden bg-[#6f452b]">
                <img
                  src="/images/soles.jpg"
                  alt="KLICL Soles"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
              </div>

              <div className="flex !min-h-[270px] flex-col p-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#f2d7bb]">
                    08 / Components
                  </p>

                  <h3 className="mt-2 text-xl font-bold">
                    Soles
                  </h3>

                  <p className="mt-3 max-w-lg text-sm leading-6 text-white/70">
                    Sole solutions for footwear manufacturing,
                    replacement and custom production.
                  </p>
                </div>

                <div className="mt-auto flex items-center gap-2 pt-4">
                  <Link
                    href="/products/soles"
                    className="rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#241812] transition hover:bg-[#f2d7bb]"
                  >
                    View Soles →
                  </Link>
                </div>
              </div>
            </div>

          </div>

          {/* MARKETPLACE CTA */}
        </div>
      </section>

      {/* BUSINESS PORTALS */}
      <section className="relative overflow-hidden bg-[#f5f1eb] px-6 py-14">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8a5a35]">
              Business Portals
            </p>

            <h2 className="mt-2 text-2xl font-bold text-[#241812] md:text-3xl">
              Choose how you work with KLICL
            </h2>

            <p className="mx-auto mt-3 max-w-xl text-xs leading-6 text-[#6b5548] md:text-sm">
              Connect with KLICL as an organization or supplier
              through our dedicated business portals.
            </p>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-2">

            {/* ORGANIZATIONS */}
            <div className="group relative min-h-[280px] overflow-hidden rounded-[1.5rem] shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl">
              <img
                src="/images/organization-portal.jpg"
                alt="KLICL Organization Portal"
                className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-[#241812]/70 transition duration-500 group-hover:bg-[#241812]/60" />

              <div className="relative z-10 flex min-h-[280px] flex-col justify-center p-6 text-white md:p-7">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-xl backdrop-blur-sm">
                  🏢
                </div>

                <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#d8b08a]">
                  01 — Organizations
                </p>

                <h3 className="mt-2 max-w-xl text-xl font-bold md:text-2xl">
                  Are you buying for an organization?
                </h3>

                <p className="mt-3 max-w-lg text-xs leading-6 text-white/75 md:text-sm">
                  Schools, companies, NGOs, institutions and government
                  organizations can register with KLICL and manage
                  product and bulk supply requests.
                </p>

                <div className="mt-5">
                  <Link
                    href="/organizations"
                    className="inline-flex items-center justify-center rounded-lg bg-[#8a5a35] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#a06d43]"
                  >
                    Organization Portal →
                  </Link>
                </div>
              </div>
            </div>

            {/* SUPPLIERS */}
            <div className="group relative min-h-[280px] overflow-hidden rounded-[1.5rem] shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl">
              <img
                src="/images/supplier-portal.jpg"
                alt="KLICL Supplier Portal"
                className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-[#241812]/65 transition duration-500 group-hover:bg-[#241812]/55" />

              <div className="relative z-10 flex min-h-[280px] flex-col justify-center p-6 text-white md:p-7">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-xl backdrop-blur-sm">
                  🐄
                </div>

                <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#d8b08a]">
                  02 — Suppliers
                </p>

                <h3 className="mt-2 max-w-xl text-xl font-bold md:text-2xl">
                  Do you supply hides &amp; skins?
                </h3>

                <p className="mt-3 max-w-lg text-xs leading-6 text-white/75 md:text-sm">
                  Suppliers can register their business, tell us what
                  materials they supply, and connect with KLICL&apos;s
                  leather raw-material sourcing network.
                </p>

                <div className="mt-5">
                  <Link
                    href="/suppliers"
                    className="inline-flex items-center justify-center rounded-lg bg-[#241812] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#8a5a35]"
                  >
                    Supplier Portal →
                  </Link>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* REQUEST A QUOTE */}
      <section
        id="quote"
        className="relative overflow-hidden bg-[#241812] px-6 py-24 text-white"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 max-w-3xl">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-[#c89b72]">
              Business Inquiries
            </p>

            <h2 className="text-4xl font-semibold tracking-tight md:text-5xl">
              Request a Quote
            </h2>

            <p className="mt-5 text-base leading-7 text-white/65 md:text-lg">
              Tell us what you need and our team will get back to you with
              product availability, pricing and supply options.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1.65fr_0.85fr]">

            {/* QUOTE FORM */}
            <div
              className="relative overflow-hidden rounded-[1.5rem] p-5 text-[#241812] shadow-2xl md:p-6"
              style={{
                backgroundImage: "url('/images/business-bg.jpg')",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <div className="absolute inset-0 bg-white/75" />

              <div className="relative">
                <div className="rounded-[2rem] bg-white p-6 text-[#241812] shadow-xl md:p-8">
                  <div className="mb-8">
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#8a5a35]">
                      Get Started
                    </p>

                    <h3 className="mt-2 text-2xl font-bold md:text-3xl">
                      How would you like to request a quote?
                    </h3>

                    <p className="mt-3 max-w-xl text-sm leading-6 text-[#6b5548]">
                      Choose the option that best describes your request. We will guide
                      you through the right process.
                    </p>
                  </div>

                  <QuoteGateway />
                </div>
              </div>
            </div>

            {/* CONTACT CARD */}
            <div
              className="relative flex flex-col justify-between overflow-hidden rounded-[1.5rem] border border-white/10 p-5 shadow-2xl md:p-6"
              style={{
                backgroundImage: "url('/images/business-bg.jpg')",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <div className="absolute inset-0 bg-[#241812]/70" />

              <div className="relative flex h-full flex-col justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#c89b72]">
                    KLICL Business
                  </p>

                  <h3 className="mt-4 text-3xl font-semibold leading-tight md:text-4xl">
                    Let&apos;s build your supply solution.
                  </h3>

                  <p className="mt-5 leading-7 text-white/60">
                    Whether you need footwear, leather materials, finished leather
                    articles or large-scale institutional supply, talk to our team
                    about your requirements.
                  </p>
                </div>

                <div className="mt-7 space-y-2">
                  <div className="border-t border-white/10 pt-3">
                    <p className="text-xs uppercase tracking-wider text-white/40">
                      Call
                    </p>

                    <a
                      href="tel:+255736389389"
                      className="mt-1 block text-lg font-medium hover:text-[#c89b72]"
                    >
                      +255 736 389 389
                    </a>
                  </div>

                  <div className="border-t border-white/10 pt-3">
                    <p className="text-xs uppercase tracking-wider text-white/40">
                      WhatsApp
                    </p>

                    <a
                      href="https://wa.me/255736389389"
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 block text-lg font-medium hover:text-[#c89b72]"
                    >
                      +255 736 389 389
                    </a>
                  </div>

                  <div className="border-t border-white/10 pt-3">
                    <p className="text-xs uppercase tracking-wider text-white/40">
                      Location
                    </p>

                    <p className="mt-1 text-lg font-medium">
                      Moshi, Kilimanjaro, Tanzania
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-3">
                    <p className="text-xs uppercase tracking-wider text-white/40">
                      Business Hours
                    </p>

                    <p className="mt-1 text-lg font-medium">
                      Monday – Saturday · 09:00 – 18:00
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* KLICL STORES */}
     <section className="bg-white px-6 py-20">
  <div className="mx-auto max-w-7xl">
    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#8a5a35]">
          Find Us
        </p>

        <p className="mt-3 max-w-md text-sm leading-7 text-[#6b5548]">
          Visit a KLICL store near you. Call us, chat with us on WhatsApp,
          or get directions directly to the store.
        </p>
      </div>
    </div>

          {/* STORE GRID */}
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

            {/* KLICL HQ */}
            <div
              className="group relative min-h-[180px] overflow-hidden rounded-[1.5rem] border border-[#eadfd5] bg-cover bg-center shadow-sm transition duration-500 hover:-translate-y-2 hover:shadow-2xl"
              style={{ backgroundImage: "url('/images/hq.jpg')" }}
            >
              <div
                className="absolute inset-0 scale-100 bg-cover bg-center transition duration-700 group-hover:scale-110"
                style={{ backgroundImage: "url('/images/hq.jpg')" }}
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#160d08]/95 via-[#241812]/55 to-[#241812]/10" />

              <div className="relative z-10 flex min-h-[180px] flex-col justify-between p-5 text-white">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#e5c29f]">
                      Headquarters
                    </p>

                    <h3 className="mt-2 text-base font-bold">
                      HQ
                    </h3>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/20 text-base backdrop-blur-md">
                    📍
                  </div>
                </div>

                <div>
                  <div className="mb-5 space-y-1 text-sm text-white/80">
                    <p>
                      <span className="font-semibold text-white">Location:</span>{" "}
                      Moshi mjini, Kilimanjaro
                    </p>

                    <p>
                      <span className="font-semibold text-white">Hours:</span>{" "}
                      Mon – Sat, 0900hrs – 1800hrs
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <a href="tel:+255712336684" className="rounded-xl border border-white/20 bg-black/30 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#241812]">
                      📞 Call
                    </a>

                    <a href="https://wa.me/255718616775" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/20 bg-[#8a5a35]/80 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-[#a66d42]">
                      💬 WhatsApp
                    </a>

                    <a href="https://maps.app.goo.gl/m3AC6Jp6oP3NfArB8" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/30 bg-white/10 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#241812]">
                      📍 Maps
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* KILIMANJARO */}
            <div className="group relative min-h-[180px] overflow-hidden rounded-[1.5rem] border border-[#eadfd5] shadow-sm transition duration-500 hover:-translate-y-2 hover:shadow-2xl">
              <div className="absolute inset-0 scale-100 bg-cover bg-center transition duration-700 group-hover:scale-110" style={{ backgroundImage: "url('/images/moshi.jpg')" }} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#160d08]/95 via-[#241812]/55 to-[#241812]/10" />

              <div className="relative z-10 flex min-h-[180px] flex-col justify-between p-5 text-white">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#e5c29f]">Retail Store</p>
                    <h3 className="mt-2 text-base font-bold">Moshi Town </h3>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/20 text-base backdrop-blur-md">📍</div>
                </div>

                <div>
                  <div className="mb-5 space-y-1 text-sm text-white/80">
                    <p><span className="font-semibold text-white">Location:</span>{" "}Moshi mjini, Kilimanjaro</p>
                    <p><span className="font-semibold text-white">Hours:</span>{" "}Mon – Sat, 0900hrs – 1800hrs</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <a href="tel:+255715909490" className="rounded-xl border border-white/20 bg-black/30 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#241812]">📞 Call</a>
                    <a href="https://wa.me/255715909490" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/20 bg-[#8a5a35]/80 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-[#a66d42]">💬 WhatsApp</a>
                    <a href="https://maps.app.goo.gl/hCRXXCXYp4xKQ49z9" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/30 bg-white/10 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#241812]">📍 Maps</a>
                  </div>
                </div>
              </div>
            </div>

            {/* ARUSHA */}
            <div className="group relative min-h-[180px] overflow-hidden rounded-[1.5rem] border border-[#eadfd5] shadow-sm transition duration-500 hover:-translate-y-2 hover:shadow-2xl">
              <div className="absolute inset-0 scale-100 bg-cover bg-center transition duration-700 group-hover:scale-110" style={{ backgroundImage: "url('/images/arusha.jpg')" }} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#160d08]/95 via-[#241812]/55 to-[#241812]/10" />

              <div className="relative z-10 flex min-h-[180px] flex-col justify-between p-5 text-white">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#e5c29f]">Retail Store</p>
                    <h3 className="mt-2 text-base font-bold"> Arusha </h3>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/20 text-base backdrop-blur-md">📍</div>
                </div>

                <div>
                  <div className="mb-5 space-y-1 text-sm text-white/80">
                    <p><span className="font-semibold text-white">Location:</span>{" "}Arusha mjini, Arusha</p>
                    <p><span className="font-semibold text-white">Hours:</span>{" "}Mon – Sat, 0900hrs – 1800hrs</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <a href="tel:+255763254492" className="rounded-xl border border-white/20 bg-black/30 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#241812]">📞 Call</a>
                    <a href="https://wa.me/255717180152" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/20 bg-[#8a5a35]/80 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-[#a66d42]">💬 WhatsApp</a>
                    <a href="https://maps.app.goo.gl/9PkFirAy7YGk89pP9" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/30 bg-white/10 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#241812]">📍 Maps</a>
                  </div>
                </div>
              </div>
            </div>

            {/* DAR ES SALAAM */}
            <div className="group relative min-h-[180px] overflow-hidden rounded-[1.5rem] border border-[#eadfd5] shadow-sm transition duration-500 hover:-translate-y-2 hover:shadow-2xl">
              <div className="absolute inset-0 scale-100 bg-cover bg-center transition duration-700 group-hover:scale-110" style={{ backgroundImage: "url('/images/dar.jpg')" }} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#160d08]/95 via-[#241812]/55 to-[#241812]/10" />

              <div className="relative z-10 flex min-h-[180px] flex-col justify-between p-5 text-white">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#e5c29f]">Retail Store</p>
                    <h3 className="mt-2 text-base font-bold">Dar es Salaam</h3>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/20 text-base backdrop-blur-md">📍</div>
                </div>

                <div>
                  <div className="mb-5 space-y-1 text-sm text-white/80">
                    <p><span className="font-semibold text-white">Location:</span>{" "}Ohio Street, Dar es Salaam</p>
                    <p><span className="font-semibold text-white">Hours:</span>{" "}Mon – Sat, 0900hrs – 1800hrs</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <a href="tel:+255658282214" className="rounded-xl border border-white/20 bg-black/30 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#241812]">📞 Call</a>
                    <a href="https://wa.me/255772310400" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/20 bg-[#8a5a35]/80 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-[#a66d42]">💬 WhatsApp</a>
                    <a href="https://maps.app.goo.gl/FfW6ync4wkcYXDQ97" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/30 bg-white/10 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#241812]">📍 Maps</a>
                  </div>
                </div>
              </div>
            </div>

            {/* MOROGORO */}
            <div className="group relative min-h-[180px] overflow-hidden rounded-[1.5rem] border border-[#eadfd5] shadow-sm transition duration-500 hover:-translate-y-2 hover:shadow-2xl">
              <div className="absolute inset-0 scale-100 bg-cover bg-center transition duration-700 group-hover:scale-110" style={{ backgroundImage: "url('/images/morogoro.jpg')" }} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#160d08]/95 via-[#241812]/55 to-[#241812]/10" />

              <div className="relative z-10 flex min-h-[180px] flex-col justify-between p-5 text-white">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#e5c29f]">Retail Store</p>
                    <h3 className="mt-2 text-base font-bold">Morogoro</h3>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/20 text-base backdrop-blur-md">📍</div>
                </div>

                <div>
                  <div className="mb-5 space-y-1 text-sm text-white/80">
                    <p><span className="font-semibold text-white">Location:</span>{" "}Uhuru Road, Morogoro</p>
                    <p><span className="font-semibold text-white">Hours:</span>{" "}Mon – Sat, 0900hrs – 1800hrs</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <a href="tel:+255785916374" className="rounded-xl border border-white/20 bg-black/30 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#241812]">📞 Call</a>
                    <a href="https://wa.me/255683308960" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/20 bg-[#8a5a35]/80 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-[#a66d42]">💬 WhatsApp</a>
                    <a href="https://maps.app.goo.gl/wb9NrcP2xUwHZqdj6" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/30 bg-white/10 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#241812]">📍 Maps</a>
                  </div>
                </div>
              </div>
            </div>

            {/* MWANZA */}
            <div className="group relative min-h-[180px] overflow-hidden rounded-[1.5rem] border border-[#eadfd5] shadow-sm transition duration-500 hover:-translate-y-2 hover:shadow-2xl">
              <div className="absolute inset-0 scale-100 bg-cover bg-center transition duration-700 group-hover:scale-110" style={{ backgroundImage: "url('/images/mwanza.jpg')" }} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#160d08]/95 via-[#241812]/55 to-[#241812]/10" />

              <div className="relative z-10 flex min-h-[180px] flex-col justify-between p-5 text-white">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#e5c29f]">Retail Store</p>
                    <h3 className="mt-2 text-base font-bold">Mwanza</h3>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/20 text-base backdrop-blur-md">📍</div>
                </div>

                <div>
                  <div className="mb-5 space-y-1 text-sm text-white/80">
                    <p><span className="font-semibold text-white">Location:</span>{" "}PSSSF Complex, Mwanza</p>
                    <p><span className="font-semibold text-white">Hours:</span>{" "}Mon – Sat, 0900hrs – 1800hrs</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <a href="tel:+255746452625" className="rounded-xl border border-white/20 bg-black/30 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#241812]">📞 Call</a>
                    <a href="https://wa.me/255752612239" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/20 bg-[#8a5a35]/80 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-[#a66d42]">💬 WhatsApp</a>
                    <a href="https://maps.app.goo.gl/p8k1cvsnhK84hUDC9" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/30 bg-white/10 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#241812]">📍 Maps</a>
                  </div>
                </div>
              </div>
            </div>

            {/* MBEYA */}
            <div className="group relative min-h-[180px] overflow-hidden rounded-[1.5rem] border border-[#eadfd5] shadow-sm transition duration-500 hover:-translate-y-2 hover:shadow-2xl">
              <div className="absolute inset-0 scale-100 bg-cover bg-center transition duration-700 group-hover:scale-110" style={{ backgroundImage: "url('/images/mbeya.jpg')" }} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#160d08]/95 via-[#241812]/55 to-[#241812]/10" />

              <div className="relative z-10 flex min-h-[180px] flex-col justify-between p-5 text-white">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#e5c29f]">Retail Store</p>
                    <h3 className="mt-2 text-base font-bold">Mbeya</h3>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/20 text-base backdrop-blur-md">📍</div>
                </div>

                <div>
                  <div className="mb-5 space-y-1 text-sm text-white/80">
                    <p><span className="font-semibold text-white">Location:</span>{" "}Uhindini Street, Mbeya</p>
                    <p><span className="font-semibold text-white">Hours:</span>{" "}Mon – Sat, 0900hrs – 1800hrs</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <a href="tel:+255752580948" className="rounded-2xl border border-white/20 bg-black/30 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#241812]">📞 Call</a>
                    <a href="https://wa.me/255752580948" target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-white/20 bg-[#8a5a35]/80 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-[#a66d42]">💬 WhatsApp</a>
                    <a href="https://maps.app.goo.gl/C4ufnT4VEaMBpPsS7" target="_blank" rel="noopener noreferrer" className="rounded-2xl border border-white/30 bg-white/10 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#241812]">📍 Maps</a>
                  </div>
                </div>
              </div>
            </div>

            {/* MANYARA */}
            <div className="group relative min-h-[180px] overflow-hidden rounded-[1.5rem] border border-[#eadfd5] shadow-sm transition duration-500 hover:-translate-y-2 hover:shadow-2xl">
              <div className="absolute inset-0 scale-100 bg-cover bg-center transition duration-700 group-hover:scale-110" style={{ backgroundImage: "url('/images/manyara.jpg')" }} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#160d08]/95 via-[#241812]/55 to-[#241812]/10" />

              <div className="relative z-10 flex min-h-[180px] flex-col justify-between p-5 text-white">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#e5c29f]">Retail Store</p>
                    <h3 className="mt-2 text-base font-bold">Manyara</h3>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/20 text-base backdrop-blur-md">📍</div>
                </div>

                <div>
                  <div className="mb-5 space-y-1 text-sm text-white/80">
                    <p><span className="font-semibold text-white">Location:</span>{" "}PSSSF, Babati</p>
                    <p><span className="font-semibold text-white">Hours:</span>{" "}Mon – Sat, 0900hrs – 1800hrs</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <a href="tel:+255785604061" className="rounded-xl border border-white/20 bg-black/30 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#241812]">📞 Call</a>
                    <a href="https://wa.me/255785604061" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/20 bg-[#8a5a35]/80 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-[#a66d42]">💬 WhatsApp</a>
                    <a href="https://maps.app.goo.gl/Vci98wCRnwPx9a7C7" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/30 bg-white/10 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#241812]">📍 Maps</a>
                  </div>
                </div>
              </div>
            </div>

            {/* DODOMA */}
            <div className="group relative min-h-[180px] overflow-hidden rounded-[1.5rem] border border-[#eadfd5] shadow-sm transition duration-500 hover:-translate-y-2 hover:shadow-xl">
              <div className="absolute inset-0 scale-100 bg-cover bg-center transition duration-700 group-hover:scale-110" style={{ backgroundImage: "url('/images/dodoma.jpg')" }} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#160d08]/95 via-[#241812]/55 to-[#241812]/10" />

              <div className="relative z-10 flex min-h-[180px] flex-col justify-between p-5 text-white">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#e5c29f]">Retail Store</p>
                    <h3 className="mt-2 text-base font-bold">Dodoma</h3>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/20 text-base backdrop-blur-md">📍</div>
                </div>

                <div>
                  <div className="mb-5 space-y-1 text-sm text-white/80">
                    <p><span className="font-semibold text-white">Location:</span>{" "}Makole, Dodoma</p>
                    <p><span className="font-semibold text-white">Hours:</span>{" "}Mon – Sat, 0900hrs – 1800hrs</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <a href="tel:+255677558006" className="rounded-xl border border-white/20 bg-black/30 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#241812]">📞 Call</a>
                    <a href="https://wa.me/255713878689" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/20 bg-[#8a5a35]/80 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-[#a66d42]">💬 WhatsApp</a>
                    <a href="https://maps.app.goo.gl/FeSbkXeyHyWi14Qo7" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/30 bg-white/10 px-2 py-2 text-center text-[11px] font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#241812]">📍 Maps</a>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* BOTTOM MESSAGE */}
          <div className="mt-8 rounded-[1.5rem] bg-[#241812] px-6 py-7 text-center text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#d8b08a]">
              More stores coming soon
            </p>

            <p className="mt-2 text-sm text-white/60">
              We are expanding our KLICL store network to serve you better.
            </p>
          </div>
        </div>
      </section>

      {/* OUR CLIENTS */}
      <section
        id="clients"
        className="relative overflow-hidden bg-[#f5f1eb] px-6 py-16"
      >
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8a5a35]">
              Trusted Partnerships
            </p>

            <h2 className="mt-3 text-3xl font-bold text-[#241812] md:text-4xl">
              Our Clients
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-[#6b5548]">
              Proud to work with organizations, institutions and businesses
              across Tanzania.
            </p>
          </div>

          {/* CLIENT LOGOS */}
          <div className="relative mt-12">
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#8a5a35]/10 blur-3xl" />

            <div className="relative grid grid-cols-2 items-center justify-items-center gap-x-8 gap-y-14 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {Array.from({ length: 10 }, (_, index) => (
                <div
                  key={index}
                  className="client-logo-float group flex h-28 w-full max-w-[180px] cursor-pointer items-center justify-center"
                  style={{ animationDelay: `${index * -0.4}s` }}
                >
                  <img
                    src={`/images/clients/client-${index + 1}.png`}
                    alt={`KLICL Client ${index + 1}`}
                    draggable="false"
                    className="h-auto max-h-20 w-auto max-w-[150px] select-none object-contain opacity-80 transition duration-500 ease-out group-hover:scale-125 group-hover:opacity-100"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#241812] px-6 py-12 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <img
              src="/klicl-logo.png"
              alt="KLICL Logo"
              className="h-20 w-auto object-contain"
            />
          </div>

          <p className="text-sm text-white/50">
            © {new Date().getFullYear()} KLICL. All rights reserved.
          </p>
        </div>
      </footer>

    </main>
  );
}
