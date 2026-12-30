import Link from "next/link";
import { notFound } from "next/navigation";
import { products } from "../../data/products";

const categoryInfo = {
  "defence-footwear": {
    title: "Defence Footwear",
    description:
      "Purpose-built footwear for defence, security and institutional requirements.",
    image: "/images/defence.jpg",
  },

  "school-shoes": {
    title: "School Shoes",
    description:
      "Durable and comfortable footwear designed for students, schools and institutional buyers.",
    image: "/images/school-shoes.jpg",
  },

  "safety-footwear": {
    title: "Safety Footwear",
    description:
      "Protective footwear designed for demanding industrial and workplace environments.",
    image: "/images/safety-boots.jpg",
  },

  "civilian-shoes": {
    title: "Civilian Shoes",
    description:
      "Modern everyday and professional footwear for men and women.",
    image: "/images/civilian-shoes.jpg",
  },

  leather: {
    title: "Leather",
    description:
      "Quality leather materials for footwear, bags, furniture and other applications.",
    image: "/images/leather2.jpg",
  },

  "leather-articles": {
    title: "Leather Articles",
    description:
      "Finished leather products including bags, belts, wallets and other leather articles.",
    image: "/images/leather-articles.jpg",
  },

  slippers: {
    title: "Slippers",
    description:
      "Comfortable and stylish slippers designed for everyday use and casual wear.",
    image: "/images/slippers.jpg",
  },

  soles: {
    title: "Soles",
    description:
      "Sole solutions for footwear manufacturing, replacement and custom production.",
    image: "/images/soles.jpg",
  },
};

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default async function CategoryPage({ params }) {
  const { category } = await params;

  const info = categoryInfo[category];

  if (!info) {
    notFound();
  }

  const categoryProducts = products.filter(
    (product) => slugify(product.category) === category
  );

  return (
    <main className="min-h-screen bg-[#f5f1eb] text-[#241812]">

      {/* HEADER */}
      <section className="relative overflow-hidden bg-[#241812] px-6 py-16 text-white md:py-20">
        <div className="absolute inset-0">
          <img
            src={info.image}
            alt={info.title}
            className="h-full w-full object-cover opacity-30"
          />

          <div className="absolute inset-0 bg-[#241812]/80" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl">

          <Link
            href="/"
            className="inline-flex items-center text-sm text-white/60 transition hover:text-white"
          >
            ← Back to KLICL Marketplace
          </Link>

          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.3em] text-[#d8b08a]">
            KLICL Marketplace
          </p>

          <h1 className="mt-3 text-4xl font-bold md:text-5xl">
            {info.title}
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/70 md:text-base">
            {info.description}
          </p>

          <div className="mt-6 inline-flex rounded-full bg-white/10 px-4 py-2 text-sm text-white/80">
            {categoryProducts.length} Products
          </div>

        </div>
      </section>

      {/* PRODUCTS */}
      <section className="px-6 py-12 md:py-16">
        <div className="mx-auto max-w-7xl">

          {categoryProducts.length === 0 ? (

            <div className="rounded-3xl bg-white p-10 text-center shadow-sm">

              <h2 className="text-2xl font-bold">
                Products coming soon
              </h2>

              <p className="mt-3 text-sm text-[#6b5548]">
                We are currently updating this category.
              </p>

            </div>

          ) : (

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

              {categoryProducts.map((product) => (

                <article
                  key={product.id}
                  className="group overflow-hidden rounded-[1.5rem] bg-white shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl"
                >

                  {/* IMAGE */}
                  <div className="relative h-[250px] overflow-hidden bg-[#e6d8ca]">

                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                    />

                    <div className="absolute left-4 top-4 rounded-full bg-[#241812]/80 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                      {product.subcategory}
                    </div>

                  </div>

                  {/* CONTENT */}
                  <div className="p-5">

                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8a5a35]">
                      {product.sku}
                    </p>

                    <h2 className="mt-2 text-xl font-bold">
                      {product.name}
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-[#6b5548]">
                      {product.description}
                    </p>

                    {/* PRICE */}
                    <div className="mt-4">

                      {product.price > 0 ? (

                        <p className="text-xl font-bold text-[#8a5a35]">
                          {product.currency}{" "}
                          {product.price.toLocaleString()}
                        </p>

                      ) : (

                        <p className="text-sm font-semibold text-[#8a5a35]">
                          Price available soon
                        </p>

                      )}

                    </div>

                    {/* SIZES */}
                    {product.sizes?.length > 0 && (

                      <div className="mt-4">

                        <p className="text-xs font-semibold uppercase tracking-wider text-[#241812]">
                          Available Sizes
                        </p>

                        <div className="mt-2 flex flex-wrap gap-2">

                          {product.sizes.map((size) => (

                            <span
                              key={size}
                              className="rounded-full bg-[#f5f1eb] px-3 py-1 text-xs text-[#5b3825]"
                            >
                              {size}
                            </span>

                          ))}

                        </div>

                      </div>

                    )}

                    {/* COLORS */}
                    {product.colors?.length > 0 && (

                      <div className="mt-4">

                        <p className="text-xs font-semibold uppercase tracking-wider text-[#241812]">
                          Colors
                        </p>

                        <div className="mt-2 flex flex-wrap gap-2">

                          {product.colors.map((color) => (

                            <span
                              key={color}
                              className="rounded-full border border-[#241812]/10 px-3 py-1 text-xs text-[#5b3825]"
                            >
                              {color}
                            </span>

                          ))}

                        </div>

                      </div>

                    )}

                    {/* ACTIONS */}
                    <div className="mt-6 flex gap-2">

                      <Link
                        href={`/products/product/${product.id}`}
                        className="flex-1 rounded-lg bg-[#241812] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#5b3825]"
                      >
                        View Product
                      </Link>

                      <button
                        type="button"
                        className="rounded-lg border border-[#241812]/20 px-4 py-3 text-sm font-semibold text-[#241812] transition hover:bg-[#f5f1eb]"
                      >
                        🛒
                      </button>

                    </div>

                  </div>

                </article>

              ))}

            </div>

          )}

        </div>
      </section>

    </main>
  );
}