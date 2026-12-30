
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type MarqueeProduct = {
  id: number;
  name: string;
  image: string;
  price: number | string;
  isTrending: boolean;
  isActive: boolean;
};

export default function ProductMarquee() {
  const [products, setProducts] = useState<MarqueeProduct[]>([]);

  const desktopTrackRef = useRef<HTMLDivElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);

  /*
  ============================================================
  LOAD TRENDING PRODUCTS FROM DATABASE
  ============================================================
  */

  useEffect(() => {
    let cancelled = false;

    const loadTrendingProducts = async () => {
      try {
        const response = await fetch("/api/products/public", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to load products.");
        }

        const data = await response.json();

        if (!cancelled) {
          const trendingProducts = (
            data.products || []
          ).filter(
            (product: MarqueeProduct) =>
              product.isTrending === true &&
              product.isActive === true
          );

          setProducts(trendingProducts);
        }
      } catch (error) {
        console.error(
          "Product Marquee loading error:",
          error
        );
      }
    };

    loadTrendingProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  /*
  ============================================================
  DESKTOP ANIMATION
  ============================================================
  */

  useEffect(() => {
    const track = desktopTrackRef.current;

    if (!track || products.length === 0) return;

    let animationFrame: number | null = null;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    let stopped = false;

    const startDesktopAnimation = () => {
      if (
        window.matchMedia("(max-width: 767px)").matches
      ) {
        return;
      }

      const cards = Array.from(
        track.querySelectorAll<HTMLElement>(
          "[data-desktop-card]"
        )
      );

      if (!cards.length) return;

      cards.forEach((card) => {
        card.style.transform = "translate3d(0,0,0)";
        card.style.zIndex = "1";
        card.style.backgroundColor = "transparent";
      });

      const getPositions = () => {
        const trackRect = track.getBoundingClientRect();

        return cards.map((card) => {
          const rect = card.getBoundingClientRect();
          return rect.left - trackRect.left;
        });
      };

      let positions = getPositions();

      const speed = 0.055;
      const frontBoost = 0.18;

      let lastTime = performance.now();

      const paused = cards.map(() => false);
      const queuePaused = cards.map(() => false);

      let selectedIndex: number | null = null;

      let releaseState:
        | {
            active: boolean;
            selectedIndex: number;
            targets: number[];
            startTime: number;
            duration: number;
          }
        | null = null;

      const getStep = () => {
        const card = cards[0];

        if (!card) return 304;

        return card.getBoundingClientRect().width + 24;
      };

      /*
      ========================================================
      PAUSE
      ========================================================
      */

      const pauseCard = (index: number) => {
        releaseState = null;

        for (let i = 0; i < queuePaused.length; i++) {
          queuePaused[i] = false;
        }

        paused[index] = true;
        selectedIndex = index;

        const card = cards[index];

        if (!card) return;

        card.style.zIndex = "100";
        card.style.backgroundColor = "#f5f1eb";
        card.style.borderRadius = "2rem";
      };

      /*
      ========================================================
      RESUME
      ========================================================
      */

      const resumeCard = (index: number) => {
        const card = cards[index];

        if (!card) return;

        const step = getStep();
        const selectedPosition = positions[index];

        const frontCards: number[] = [];
        const backCards: number[] = [];

        for (let i = 0; i < cards.length; i++) {
          if (i === index) continue;

          if (positions[i] > selectedPosition) {
            frontCards.push(i);
          } else {
            backCards.push(i);
          }
        }

        frontCards.sort(
          (a, b) => positions[a] - positions[b]
        );

        backCards.sort(
          (a, b) => positions[b] - positions[a]
        );

        for (const cardIndex of frontCards) {
          queuePaused[cardIndex] = true;
        }

        for (const cardIndex of backCards) {
          queuePaused[cardIndex] = true;
        }

        const targets = positions.slice();

        let behindPosition = selectedPosition - step;

        for (const cardIndex of backCards) {
          targets[cardIndex] = behindPosition;
          behindPosition -= step;
        }

        let frontPosition = selectedPosition + step;

        for (const cardIndex of frontCards) {
          targets[cardIndex] = frontPosition;
          frontPosition += step;
        }

        releaseState = {
          active: true,
          selectedIndex: index,
          targets,
          startTime: performance.now(),
          duration: 520,
        };

        paused[index] = false;
        card.style.zIndex = "100";
      };

      /*
      ========================================================
      POINTER EVENTS
      ========================================================
      */

      const handlers = cards.map((card, index) => {
        const onEnter = (event: PointerEvent) => {
          if (event.pointerType === "mouse") {
            pauseCard(index);
          }
        };

        const onLeave = (event: PointerEvent) => {
          if (event.pointerType === "mouse") {
            resumeCard(index);
          }
        };

        const onDown = (event: PointerEvent) => {
          if (event.pointerType === "mouse") {
            pauseCard(index);
          }
        };

        const onUp = (event: PointerEvent) => {
          if (event.pointerType === "mouse") {
            resumeCard(index);
          }
        };

        const onCancel = (event: PointerEvent) => {
          if (event.pointerType === "mouse") {
            resumeCard(index);
          }
        };

        card.addEventListener("pointerenter", onEnter);
        card.addEventListener("pointerleave", onLeave);
        card.addEventListener("pointerdown", onDown);
        card.addEventListener("pointerup", onUp);
        card.addEventListener("pointercancel", onCancel);

        return {
          onEnter,
          onLeave,
          onDown,
          onUp,
          onCancel,
        };
      });

      /*
      ========================================================
      ANIMATION LOOP
      ========================================================
      */

      const positionsInitial = positions.slice();

      const animate = (time: number) => {
        if (stopped) return;

        if (
          window.matchMedia("(max-width: 767px)").matches
        ) {
          return;
        }

        const delta = Math.min(time - lastTime, 32);
        lastTime = time;

        const step = getStep();

        /*
        RELEASE MODE
        */

        if (releaseState?.active) {
          const elapsed = time - releaseState.startTime;

          const progress = Math.min(
            elapsed / releaseState.duration,
            1
          );

          const eased =
            1 - Math.pow(1 - progress, 3);

          for (let i = 0; i < cards.length; i++) {
            if (i === releaseState.selectedIndex) continue;
            if (!queuePaused[i]) continue;

            const current = positions[i];
            const target = releaseState.targets[i];

            positions[i] =
              current + (target - current) * eased * 0.18;
          }

          for (let i = 0; i < cards.length; i++) {
            if (i === releaseState.selectedIndex) continue;
            if (!queuePaused[i]) continue;

            if (
              positions[i] >
              positions[releaseState.selectedIndex]
            ) {
              positions[i] += frontBoost * delta;
            }
          }

          let properlySpaced = true;

          for (let i = 0; i < cards.length; i++) {
            if (i === releaseState.selectedIndex) continue;
            if (!queuePaused[i]) continue;

            const difference = Math.abs(
              positions[i] - releaseState.targets[i]
            );

            if (difference > 1.5) {
              properlySpaced = false;
              break;
            }
          }

          if (progress >= 1 || properlySpaced) {
            for (let i = 0; i < cards.length; i++) {
              if (queuePaused[i]) {
                positions[i] = releaseState.targets[i];
              }
            }

            for (let i = 0; i < queuePaused.length; i++) {
              queuePaused[i] = false;
            }

            const selectedCard =
              cards[releaseState.selectedIndex];

            if (selectedCard) {
              selectedCard.style.zIndex = "1";
              selectedCard.style.backgroundColor = "transparent";
            }

            selectedIndex = null;
            releaseState = null;
          }
        }

        /*
        NORMAL MOVEMENT
        */

        if (!releaseState?.active) {
          for (let i = 0; i < cards.length; i++) {
            if (!paused[i] && !queuePaused[i]) {
              positions[i] -= speed * delta;
            }
          }
        }

        /*
        INFINITE DESKTOP LOOP
        */

        for (let i = 0; i < cards.length; i++) {
          if (
            releaseState?.active &&
            queuePaused[i]
          ) {
            continue;
          }

          if (positions[i] < -step) {
            let rightMost = -Infinity;

            for (let j = 0; j < positions.length; j++) {
              if (j === i) continue;

              rightMost = Math.max(
                rightMost,
                positions[j]
              );
            }

            positions[i] = rightMost + step;
          }
        }

        /*
        APPLY TRANSFORMS
        */

        for (let i = 0; i < cards.length; i++) {
          const card = cards[i];

          const originalPosition = positionsInitial[i];

          const movement =
            positions[i] - originalPosition;

          card.style.transform =
            `translate3d(${movement}px, 0, 0)`;

          if (
            paused[i] ||
            selectedIndex === i
          ) {
            card.style.zIndex = "100";
          } else {
            card.style.zIndex = "1";
          }
        }

        animationFrame = requestAnimationFrame(animate);
      };

      animationFrame = requestAnimationFrame(animate);

      /*
      CLEANUP
      */

      return () => {
        if (animationFrame !== null) {
          cancelAnimationFrame(animationFrame);
          animationFrame = null;
        }

        cards.forEach((card, index) => {
          const handler = handlers[index];

          card.removeEventListener(
            "pointerenter",
            handler.onEnter
          );

          card.removeEventListener(
            "pointerleave",
            handler.onLeave
          );

          card.removeEventListener(
            "pointerdown",
            handler.onDown
          );

          card.removeEventListener(
            "pointerup",
            handler.onUp
          );

          card.removeEventListener(
            "pointercancel",
            handler.onCancel
          );

          card.style.transform = "";
          card.style.zIndex = "";
          card.style.backgroundColor = "";
        });
      };
    };

    /*
    START DESKTOP
    */

    let cleanupDesktop: (() => void) | undefined;

    const initialize = () => {
      if (cleanupDesktop) {
        cleanupDesktop();
        cleanupDesktop = undefined;
      }

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (!stopped) {
            cleanupDesktop = startDesktopAnimation();
          }
        });
      });
    };

    initialize();

    /*
    REINITIALIZE AFTER RESIZE
    */

    const handleResize = () => {
      if (resizeTimer) {
        clearTimeout(resizeTimer);
      }

      resizeTimer = setTimeout(() => {
        initialize();
      }, 250);
    };

    window.addEventListener("resize", handleResize);

    /*
    CLEANUP
    */

    return () => {
      stopped = true;

      if (resizeTimer) {
        clearTimeout(resizeTimer);
      }

      window.removeEventListener("resize", handleResize);

      if (cleanupDesktop) {
        cleanupDesktop();
      }

      if (animationFrame !== null) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [products.length]);

  /*
  ============================================================
  MOBILE INFINITE SWIPE
  ============================================================
  */

  useEffect(() => {
    const container = mobileTrackRef.current;

    if (!container || products.length === 0) return;

    const itemCount = products.length;

    let initialized = false;

    const setInitialPosition = () => {
      if (initialized) return;

      const first = container.children[0] as
        | HTMLElement
        | undefined;

      if (!first) return;

      const firstWidth = first.offsetWidth;
      const gap = 24;

      const setWidth = itemCount * (firstWidth + gap);

      container.scrollLeft = setWidth;
      initialized = true;
    };

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setInitialPosition();
      });
    });

    /*
    INFINITE SCROLL
    */

    const handleScroll = () => {
      const first = container.children[0] as
        | HTMLElement
        | undefined;

      if (!first) return;

      const firstWidth = first.offsetWidth;
      const gap = 24;

      const setWidth = itemCount * (firstWidth + gap);

      if (container.scrollLeft >= setWidth * 2) {
        container.scrollLeft -= setWidth;
      }

      if (container.scrollLeft <= 0) {
        container.scrollLeft += setWidth;
      }
    };

    container.addEventListener(
      "scroll",
      handleScroll,
      { passive: true }
    );

    return () => {
      container.removeEventListener(
        "scroll",
        handleScroll
      );
    };
  }, [products.length]);

  /*
  ============================================================
  PRODUCT CARD
  ============================================================
  */

  const ProductCard = ({
    product,
    desktop = false,
  }: {
    product: MarqueeProduct;
    desktop?: boolean;
  }) => {
    return (
      <Link
        href={`/products/product/${product.id}`}
        {...(desktop
          ? {
              "data-desktop-card": true,
            }
          : {})}
        className="
          group
          relative
          block
          w-[250px]
          shrink-0
          sm:w-[280px]
        "
      >
        <div
          className="
            relative
            h-[300px]
            overflow-visible
            rounded-[2rem]
          "
        >
          <div
            className="
              relative
              h-full
              overflow-hidden
              rounded-[2rem]
              border
              border-[#241812]/10
              bg-[#f5f1eb]
              shadow-sm
              transition-all
              duration-500
              group-hover:-translate-y-2
              group-hover:shadow-2xl
            "
          >
            <img
              src={product.image}
              alt={product.name}
              draggable={false}
              className="
                h-full
                w-full
                object-cover
                transition-transform
                duration-700
                group-hover:scale-105
              "
            />

            {/* OVERLAY */}

            <div
              className="
                absolute
                inset-0
                bg-gradient-to-t
                from-[#241812]/35
                via-transparent
                to-transparent
              "
            />

            {/* KLICL LOGO */}

            <div
              className="
                absolute
                right-4
                top-4
                z-10
              "
            >
              <img
                src="/klicl-logo.png"
                alt="KLICL"
                draggable={false}
                className="
                  h-8
                  w-auto
                  object-contain
                  drop-shadow-[0_2px_5px_rgba(0,0,0,0.4)]
                "
              />
            </div>
          </div>

          {/* PRICE */}

          <div
            className="
              absolute
              bottom-[-18px]
              left-1/2
              z-20
              -translate-x-1/2
              whitespace-nowrap
              rounded-full
              bg-[#241812]
              px-6
              py-3
              text-sm
              font-bold
              text-white
              shadow-xl
              transition-all
              duration-300
              group-hover:scale-105
            "
          >
            TZS{" "}
            {Number(product.price).toLocaleString()}
          </div>
        </div>

        {/* PRODUCT NAME */}

        <div
          className="
            px-2
            pt-9
          "
        >
          <h3
            className="
              text-center
              text-base
              font-bold
              text-[#241812]
              transition-colors
              duration-300
              group-hover:text-[#8a5a35]
            "
          >
            {product.name}
          </h3>

          {/* SHOP NOW */}

          <div
            className="
              mt-5
              flex
              justify-center
            "
          >
            <span
              className="
                relative
                inline-flex
                items-center
                gap-2
                overflow-hidden
                rounded-xl
                border
                border-[#f3d27a]
                bg-gradient-to-b
                from-[#ffe28a]
                via-[#d9aa3a]
                to-[#a97816]
                px-6
                py-2.5
                text-xs
                font-extrabold
                uppercase
                tracking-wider
                text-[#241812]
                shadow-[0_6px_0_#6f4b0b,0_10px_18px_rgba(0,0,0,0.25)]
                transition-all
                duration-300
                group-hover:-translate-y-2
                group-hover:shadow-[0_10px_0_#6f4b0b,0_18px_28px_rgba(0,0,0,0.30)]
                group-active:translate-y-[2px]
              "
            >
              {/* SHINE */}

              <span
                className="
                  absolute
                  inset-y-0
                  -left-10
                  w-8
                  rotate-12
                  bg-white/70
                  blur-sm
                  transition-transform
                  duration-700
                  group-hover:translate-x-[200px]
                "
              />

              {/* CART */}

              <span
                className="
                  relative
                  text-base
                  leading-none
                "
              >
                🛒
              </span>

              <span className="relative">
                Shop Now
              </span>
            </span>
          </div>
        </div>
      </Link>
    );
  };

  /*
  ============================================================
  RETURN
  ============================================================
  */

  return (
    <div className="w-full">

      {/* ======================================================
          DESKTOP
          ====================================================== */}

      <div
        className="
          hidden
          w-full
          overflow-hidden
          md:block
        "
      >
        <div
          ref={desktopTrackRef}
          className="
            relative
            flex
            w-max
            gap-6
          "
        >
          {products
            .concat(products)
            .map((product, index) => (
              <ProductCard
                key={`desktop-${product.id}-${index}`}
                product={product}
                desktop
              />
            ))}
        </div>
      </div>

      {/* ======================================================
          MOBILE
          MANUAL SWIPE ONLY
          INFINITE LOOP
          ====================================================== */}

      <div
        ref={mobileTrackRef}
        className="
          block
          w-full
          overflow-x-auto
          overflow-y-hidden
          md:hidden
          overscroll-x-contain
        "
        style={{
          WebkitOverflowScrolling: "touch",
          scrollbarWidth: "none",
          touchAction: "pan-x",
        }}
      >
        <div
          className="
            flex
            w-max
            gap-6
            px-4
            pb-2
          "
        >
          {/* FIRST SET */}

          {products.map((product, index) => (
            <ProductCard
              key={`mobile-1-${product.id}-${index}`}
              product={product}
            />
          ))}

          {/* SECOND SET */}

          {products.map((product, index) => (
            <ProductCard
              key={`mobile-2-${product.id}-${index}`}
              product={product}
            />
          ))}

          {/* THIRD SET */}

          {products.map((product, index) => (
            <ProductCard
              key={`mobile-3-${product.id}-${index}`}
              product={product}
            />
          ))}

          <div className="w-4 shrink-0" />
        </div>
      </div>
    </div>
  );
}
