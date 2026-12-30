import Link from "next/link";

export default function TanneryPage() {
  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">

      {/* ========================================================= */}
      {/* HERO */}
      {/* ========================================================= */}

      <section
        className="relative overflow-hidden bg-[#241812]"
        style={{
          height: "120px",
          minHeight: "120px",
          maxHeight: "120px",
        }}
      >
        <img
          src="/images/tannery.jpg"
          alt="KLICL Tannery"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        <div className="absolute inset-0 bg-[#241812]/50" />

        <div className="absolute inset-0 bg-gradient-to-r from-[#241812]/90 via-[#241812]/45 to-transparent" />

        <div className="relative mx-auto flex h-full max-w-7xl items-end px-6 pb-2">
  
  <Link
    href="/"
    className="absolute left-6 top-3 inline-flex items-center rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
  >
    ← Back
  </Link>

  <div className="max-w-2xl"></div>
          <div className="max-w-2xl">

            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#d8b08a] md:text-sm">
              KLICL Tannery
            </p>

            <h1 className="mt-1 text-3xl font-bold leading-tight text-white md:text-5xl">
              From hides. To quality leather.
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-white/80 md:text-base">
              Quality leather starts at the source. At KLICL, our
              tannery transforms hides and skins into durable,
              versatile leather for footwear, leather articles and
              industrial applications.
            </p>

          </div>
        </div>
      </section>


      {/* ========================================================= */}
      {/* INTRODUCTION */}
      {/* ========================================================= */}

      <section className="px-6 py-10 md:py-14">

        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.8fr_1.2fr]">

          <div>

            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8a5a35]">
              Our Tannery
            </p>

            <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
              Where KLICL leather begins.
            </h2>

          </div>

          <div className="space-y-4 text-sm leading-7 text-[#6b5548]">

            <p>
              The tannery is at the heart of KLICL's leather
              manufacturing journey. It is where carefully selected
              hides and skins are processed into leather suitable for
              different applications.
            </p>

            <p>
              Our approach combines controlled processing,
              experienced craftsmanship and quality inspection to
              produce leather with the characteristics required for
              footwear, leather articles and other manufacturing
              needs.
            </p>

            <p>
              From the preparation of hides and skins to finishing,
              every stage contributes to the performance, appearance
              and consistency of the final leather.
            </p>

          </div>

        </div>

      </section>


      {/* ========================================================= */}
      {/* THE LEATHER JOURNEY */}
      {/* ========================================================= */}

      <section className="bg-white px-6 py-16 md:py-20">

        <div className="mx-auto max-w-7xl">

          {/* SECTION INTRO */}

          <div className="max-w-3xl">

            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8a5a35]">
              The KLICL Leather Journey
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-5xl">
              From raw hide to finished leather.
            </h2>

            <p className="mt-5 text-sm leading-7 text-[#6b5548] md:text-base">
              Every piece of leather has a journey. At KLICL, hides
              and skins move through carefully managed stages before
              becoming finished leather ready for production.
            </p>

          </div>


          {/* ===================================================== */}
          {/* STAGE 01 */}
          {/* ===================================================== */}

          <div className="mt-14 grid gap-8 border-t border-[#e6ddd5] pt-10 md:grid-cols-[120px_1fr]">

            <div>
              <span className="text-sm font-bold text-[#8a5a35]">
                01
              </span>

              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a887c]">
                Beginning
              </p>
            </div>

            <div className="max-w-3xl">

              <h3 className="text-2xl font-bold md:text-3xl">
                Hides & Skins
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#6b5548] md:text-base">
                The journey starts with hides and skins selected for
                processing. The raw material is inspected and prepared
                before entering the tanning process.
              </p>

              <div className="mt-5 border-l-2 border-[#d8b08a] pl-4">

                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#8a5a35]">
                  At this stage
                </p>

                <p className="mt-1 text-sm text-[#6b5548]">
                  Raw hides and skins are received, assessed and
                  prepared for processing.
                </p>

              </div>

            </div>

          </div>


          {/* ===================================================== */}
          {/* STAGE 02 */}
          {/* ===================================================== */}

          <div className="grid gap-8 border-t border-[#e6ddd5] pt-10 md:grid-cols-[120px_1fr]">

            <div>
              <span className="text-sm font-bold text-[#8a5a35]">
                02
              </span>

              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a887c]">
                Preparation
              </p>
            </div>

            <div className="max-w-3xl">

              <h3 className="text-2xl font-bold md:text-3xl">
                Hide Preparation
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#6b5548] md:text-base">
                The hides are cleaned and prepared through controlled
                processing. Unwanted materials are removed and the
                hides are brought into the right condition for tanning.
              </p>

              <div className="mt-5 border-l-2 border-[#d8b08a] pl-4">

                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#8a5a35]">
                  At this stage
                </p>

                <p className="mt-1 text-sm text-[#6b5548]">
                  Cleaning, preparation and conditioning create the
                  foundation for the tanning process.
                </p>

              </div>

            </div>

          </div>


          {/* ===================================================== */}
          {/* STAGE 03 */}
          {/* ===================================================== */}

          <div className="grid gap-8 border-t border-[#e6ddd5] pt-10 md:grid-cols-[120px_1fr]">

            <div>
              <span className="text-sm font-bold text-[#8a5a35]">
                03
              </span>

              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a887c]">
                Tanning
              </p>
            </div>

            <div className="max-w-3xl">

              <h3 className="text-2xl font-bold md:text-3xl">
                Tanning
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#6b5548] md:text-base">
                This is where prepared hides are transformed into
                stable leather. The tanning process helps preserve the
                material and gives it the durability needed for
                practical use.
              </p>

              <div className="mt-5 border-l-2 border-[#d8b08a] pl-4">

                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#8a5a35]">
                  At this stage
                </p>

                <p className="mt-1 text-sm text-[#6b5548]">
                  The hide structure is converted into stable,
                  usable leather.
                </p>

              </div>

            </div>

          </div>


          {/* ===================================================== */}
          {/* STAGE 04 */}
          {/* ===================================================== */}

          <div className="grid gap-8 border-t border-[#e6ddd5] pt-10 md:grid-cols-[120px_1fr]">

            <div>
              <span className="text-sm font-bold text-[#8a5a35]">
                04
              </span>

              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a887c]">
                Development
              </p>
            </div>

            <div className="max-w-3xl">

              <h3 className="text-2xl font-bold md:text-3xl">
                Retanning & Conditioning
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#6b5548] md:text-base">
                The leather is further developed to achieve the
                characteristics required for its intended application.
                This stage can influence properties such as feel,
                fullness, softness and performance.
              </p>

              <div className="mt-5 border-l-2 border-[#d8b08a] pl-4">

                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#8a5a35]">
                  At this stage
                </p>

                <p className="mt-1 text-sm text-[#6b5548]">
                  Leather characteristics are developed according to
                  the intended use.
                </p>

              </div>

            </div>

          </div>


          {/* ===================================================== */}
          {/* STAGE 05 */}
          {/* ===================================================== */}

          <div className="grid gap-8 border-t border-[#e6ddd5] pt-10 md:grid-cols-[120px_1fr]">

            <div>
              <span className="text-sm font-bold text-[#8a5a35]">
                05
              </span>

              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a887c]">
                Colour
              </p>
            </div>

            <div className="max-w-3xl">

              <h3 className="text-2xl font-bold md:text-3xl">
                Dyeing
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#6b5548] md:text-base">
                Colour is developed according to the required
                specification. The leather is processed to achieve
                the desired colour and an even, consistent appearance.
              </p>

              <div className="mt-5 border-l-2 border-[#d8b08a] pl-4">

                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#8a5a35]">
                  At this stage
                </p>

                <p className="mt-1 text-sm text-[#6b5548]">
                  The leather receives its required colour and visual
                  character.
                </p>

              </div>

            </div>

          </div>


          {/* ===================================================== */}
          {/* STAGE 06 */}
          {/* ===================================================== */}

          <div className="grid gap-8 border-t border-[#e6ddd5] pt-10 md:grid-cols-[120px_1fr]">

            <div>
              <span className="text-sm font-bold text-[#8a5a35]">
                06
              </span>

              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a887c]">
                Finishing
              </p>
            </div>

            <div className="max-w-3xl">

              <h3 className="text-2xl font-bold md:text-3xl">
                Drying & Finishing
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#6b5548] md:text-base">
                The leather is dried and finished according to its
                intended application. Surface appearance, feel and
                protection are developed during this stage.
              </p>

              <div className="mt-5 border-l-2 border-[#d8b08a] pl-4">

                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#8a5a35]">
                  At this stage
                </p>

                <p className="mt-1 text-sm text-[#6b5548]">
                  The leather receives its final surface character
                  and finish.
                </p>

              </div>

            </div>

          </div>


          {/* ===================================================== */}
          {/* STAGE 07 */}
          {/* ===================================================== */}

          <div className="grid gap-8 border-t border-[#e6ddd5] pt-10 md:grid-cols-[120px_1fr]">

            <div>
              <span className="text-sm font-bold text-[#8a5a35]">
                07
              </span>

              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a887c]">
                Quality
              </p>
            </div>

            <div className="max-w-3xl">

              <h3 className="text-2xl font-bold md:text-3xl">
                Quality Inspection
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#6b5548] md:text-base">
                Before leaving the tannery, finished leather is
                inspected for consistency, appearance and the
                characteristics required for its intended use.
              </p>

              <div className="mt-5 border-l-2 border-[#d8b08a] pl-4">

                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#8a5a35]">
                  Final result
                </p>

                <p className="mt-1 text-sm text-[#6b5548]">
                  Approved leather ready for production and customer
                  requirements.
                </p>

              </div>

            </div>

          </div>


          {/* ===================================================== */}
          {/* END OF JOURNEY */}
          {/* ===================================================== */}

          <div className="mt-16 rounded-[1.75rem] bg-[#241812] p-8 text-white md:p-12">

            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#d8b08a]">
              The Journey Continues
            </p>

            <h3 className="mt-3 text-3xl font-bold md:text-4xl">
              Ready leather. Ready for production.
            </h3>

            <p className="mt-4 max-w-3xl text-sm leading-7 text-white/70 md:text-base">
              Once approved, KLICL leather can move into the next
              stage of manufacturing — becoming footwear, leather
              articles and other products designed for real-world use.
            </p>

          </div>

        </div>

      </section>


      {/* ========================================================= */}
      {/* QUALITY SECTION */}
      {/* ========================================================= */}

      <section className="bg-[#241812] px-6 py-16 text-white">

        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2 lg:items-center">

          <div>

            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#d8b08a]">
              KLICL Quality
            </p>

            <h2 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">
              Leather made for real-world applications.
            </h2>

          </div>

          <div>

            <p className="text-sm leading-7 text-white/65">
              KLICL leather is developed for applications where
              durability, appearance and consistency matter.
              Different finishing requirements can support different
              footwear, leather article and industrial applications.
            </p>

          </div>

        </div>

      </section>


      {/* ========================================================= */}
      {/* APPLICATIONS */}
      {/* ========================================================= */}

      <section className="px-6 py-16">

        <div className="mx-auto max-w-7xl">

          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#8a5a35]">
            Applications
          </p>

          <h2 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">
            Leather for different industries.
          </h2>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {/* FOOTWEAR */}

            <div className="rounded-2xl bg-white p-6 shadow-sm">

              <h3 className="font-bold">
                Footwear
              </h3>

              <p className="mt-3 text-sm leading-6 text-[#6b5548]">
                Leather for shoes, boots and other footwear
                applications.
              </p>

            </div>


            {/* LEATHER ARTICLES */}

            <div className="rounded-2xl bg-white p-6 shadow-sm">

              <h3 className="font-bold">
                Leather Articles
              </h3>

              <p className="mt-3 text-sm leading-6 text-[#6b5548]">
                Materials for bags, belts, wallets and other
                leather products.
              </p>

            </div>


            {/* INDUSTRIAL */}

            <div className="rounded-2xl bg-white p-6 shadow-sm">

              <h3 className="font-bold">
                Industrial Applications
              </h3>

              <p className="mt-3 text-sm leading-6 text-[#6b5548]">
                Leather solutions for selected industrial and
                manufacturing requirements.
              </p>

            </div>


            {/* CUSTOM */}

            <div className="rounded-2xl bg-white p-6 shadow-sm">

              <h3 className="font-bold">
                Custom Requirements
              </h3>

              <p className="mt-3 text-sm leading-6 text-[#6b5548]">
                Leather requirements developed around specific
                application needs.
              </p>

            </div>

          </div>

        </div>

      </section>


      {/* ========================================================= */}
      {/* FINAL CTA */}
      {/* ========================================================= */}

      <section className="px-6 pb-16">

        <div className="mx-auto max-w-7xl">

          <div className="rounded-[1.75rem] bg-[#8a5a35] px-7 py-10 text-white md:px-12">

            <div className="max-w-3xl">

              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#f2d7bb]">
                KLICL Leather
              </p>

              <h2 className="mt-3 text-3xl font-bold md:text-4xl">
                Explore our leather products.
              </h2>

              <p className="mt-4 text-sm leading-7 text-white/75">
                Discover KLICL leather available through our Product
                Marketplace and find the right material for your
                application.
              </p>

              <div className="mt-7">

                <Link
                  href="/products/leather"
                  className="inline-flex rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-[#241812] transition hover:bg-[#ead8c8]"
                >
                  Explore Leather Products →
                </Link>

              </div>

            </div>

          </div>

        </div>

      </section>

    </main>
  );
}