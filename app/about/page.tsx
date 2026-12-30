
"use client";

import { useState } from "react";
import Navbar from "../components/Navbar";

type Language = "en" | "sw";

const content = {
  en: {
    label: "THE STORY OF KLICL",
    title: "Our Story",
    subtitle:
      "Building Tanzania's leather and footwear industry through local manufacturing, craftsmanship and value addition.",
    chapter1: "CHAPTER ONE",
    historyTitle: "The Beginning of Our Journey",
    history: [
      "Kilimanjaro International Leather Industries Co. Ltd (KLICL) is a Tanzanian leather manufacturing company established through a joint venture between the Public Service Social Security Fund (PSSSF) and Prisons Corporation Sole. The company was created with the aim of contributing to the development of Tanzania's leather industry and strengthening local manufacturing.",
      "The initiative to establish the leather industry began in March 2017 through cooperation between Tanzania Prisons Service and the former Parastatal Pensions Fund (PPF). This initiative laid the foundation for a project focused on making better use of locally available resources and developing the country's leather value chain.",
      "On 26 May 2017, the joint venture was formally established between PSSSF and Prisons Corporation Sole. On 30 May 2017, the company was registered as Karanga Leather Industries before later adopting the name Kilimanjaro International Leather Industries Co. Ltd (KLICL).",
      "The establishment of KLICL represented an important step towards developing local capacity in leather processing and the manufacture of finished leather products. The project brought together investment, infrastructure and the contribution of different institutions to support the growth of the industry."
    ],
    chapter2: "CHAPTER TWO",
    operationsTitle: "Our Manufacturing Activities",
    operations: [
      "KLICL's manufacturing activities focus on transforming hides and skins into valuable leather products. Through leather processing, raw materials are converted into finished leather that can be used in different manufacturing applications.",
      "The company is also involved in footwear manufacturing. This includes producing shoes intended for institutional, professional and everyday use, with a focus on serving different customer and market requirements.",
      "In addition to leather and footwear, KLICL's product activities include shoe soles and other leather goods such as belts and bags. These activities form part of the wider effort to add value to leather resources through local production."
    ],
    chapter3: "CHAPTER THREE",
    contributionTitle: "Our Contribution to Tanzania",
    contribution: [
      "KLICL is part of the development of Tanzania's leather value chain. By focusing on local manufacturing, the company contributes to the transformation of locally available resources into finished products.",
      "The development of the leather industry also creates opportunities for skills development, industrial experience and participation in manufacturing activities. These areas are important to the continued growth of Tanzania's industrial sector.",
      "KLICL remains focused on leather processing, footwear and other leather products for local and wider markets, while contributing to the development of the country's manufacturing capabilities."
    ],
    valuesTitle: "The Principles Behind Our Work",
    values: [
      "Local value addition",
      "Manufacturing skills development",
      "Leather industry development",
      "Tanzanian-made products"
    ],
    closingTitle: "Our Identity",
    slogan: "Ngozi Zetu, Bidhaa Zetu.",
    closing: "Proudly contributing to Tanzania's manufacturing future."
  },

  sw: {
    label: "SIMULIZI YA KLICL",
    title: "Historia Yetu",
    subtitle:
      "Kujenga sekta ya ngozi na viatu nchini Tanzania kupitia uzalishaji wa ndani, ujuzi na kuongeza thamani ya rasilimali zetu.",
    chapter1: "SURA YA KWANZA",
    historyTitle: "Mwanzo wa Safari Yetu",
    history: [
      "Kilimanjaro International Leather Industries Co. Ltd (KLICL) ni kampuni ya Kitanzania inayojishughulisha na uzalishaji wa bidhaa za ngozi. Kampuni ilianzishwa kupitia ubia kati ya Mfuko wa Hifadhi ya Jamii kwa Watumishi wa Umma (PSSSF) na Prisons Corporation Sole. Lengo la kuanzishwa kwake lilikuwa kuchangia maendeleo ya sekta ya ngozi nchini Tanzania na kuimarisha uzalishaji wa bidhaa hapa nchini.",
      "Mpango wa kuanzisha kiwanda cha ngozi ulianza Machi 2017 kupitia ushirikiano kati ya Jeshi la Magereza Tanzania na iliyokuwa Parastatal Pensions Fund (PPF). Mpango huu uliweka msingi wa mradi uliolenga kutumia vizuri rasilimali zinazopatikana nchini na kuendeleza mnyororo wa thamani wa sekta ya ngozi.",
      "Tarehe 26 Mei 2017, ubia kati ya PSSSF na Prisons Corporation Sole ulianzishwa rasmi. Baadaye, tarehe 30 Mei 2017, kampuni ilisajiliwa kwa jina la Karanga Leather Industries kabla ya kutumia jina la Kilimanjaro International Leather Industries Co. Ltd (KLICL).",
      "Kuanzishwa kwa KLICL kulikuwa hatua muhimu katika kujenga uwezo wa ndani wa kuchakata ngozi na kutengeneza bidhaa zilizokamilika. Mradi huu ulihusisha uwekezaji, miundombinu na mchango wa taasisi mbalimbali kwa lengo la kusaidia ukuaji wa sekta ya ngozi nchini."
    ],
    chapter2: "SURA YA PILI",
    operationsTitle: "Shughuli Zetu za Uzalishaji",
    operations: [
      "Shughuli za uzalishaji za KLICL zinalenga kubadilisha ngozi ghafi za wanyama kuwa bidhaa za ngozi zenye thamani. Kupitia uchakataji wa ngozi, malighafi hubadilishwa na kuwa ngozi iliyokamilika inayoweza kutumika katika shughuli mbalimbali za uzalishaji.",
      "Kampuni pia inajihusisha na utengenezaji wa viatu. Shughuli hii inahusisha uzalishaji wa viatu kwa matumizi ya taasisi, wataalamu na matumizi ya kila siku, kwa kuzingatia mahitaji mbalimbali ya wateja na masoko.",
      "Mbali na ngozi na viatu, shughuli za bidhaa za KLICL zinajumuisha utengenezaji wa soli za viatu na bidhaa nyingine za ngozi kama mikanda na mabegi. Shughuli hizi ni sehemu ya juhudi za kuongeza thamani ya rasilimali za ngozi kupitia uzalishaji wa ndani."
    ],
    chapter3: "SURA YA TATU",
    contributionTitle: "Mchango Wetu kwa Tanzania",
    contribution: [
      "KLICL ni sehemu ya maendeleo ya mnyororo wa thamani wa sekta ya ngozi nchini Tanzania. Kwa kujikita katika uzalishaji wa ndani, kampuni inachangia katika kubadilisha rasilimali zinazopatikana nchini kuwa bidhaa zilizokamilika.",
      "Maendeleo ya sekta ya ngozi pia yanafungua fursa za kukuza ujuzi, kupata uzoefu wa viwanda na kushiriki katika shughuli za uzalishaji. Maeneo haya ni muhimu katika kuendeleza ukuaji wa sekta ya viwanda nchini Tanzania.",
      "KLICL inaendelea kujikita katika uchakataji wa ngozi, utengenezaji wa viatu na bidhaa nyingine za ngozi kwa ajili ya masoko ya ndani na nje, huku ikichangia katika kukuza uwezo wa uzalishaji nchini."
    ],
    valuesTitle: "Misingi ya Shughuli Zetu",
    values: [
      "Kuongeza thamani ya bidhaa za ndani",
      "Kukuza ujuzi wa uzalishaji",
      "Kuendeleza sekta ya ngozi",
      "Bidhaa zilizotengenezwa Tanzania"
    ],
    closingTitle: "Utambulisho Wetu",
    slogan: "Ngozi Zetu, Bidhaa Zetu.",
    closing: "Tunajivunia kuchangia maendeleo ya viwanda Tanzania."
  }
};

export default function AboutPage() {
  const [language, setLanguage] = useState<Language>("en");
  const data = content[language];

  return (
    <main className="relative isolate min-h-screen overflow-hidden text-[#241812]">

      
{/* BACKGROUND LAYERS */}
<div
  aria-hidden="true"
  className="pointer-events-none absolute inset-0 z-0"
>
  {/* FACTORY IMAGE - SOFT BACKGROUND */}
<div
  className="absolute inset-0 bg-cover bg-center bg-no-repeat"
  style={{
    backgroundImage: "url('/images/factory.jpg')",
    opacity: 0.35,
  }}
/>

  {/* LIGHT DARK OVERLAY */}
  <div
    className="absolute inset-0"
    style={{
      backgroundColor: "rgba(36, 24, 18, 0.12)",
    }}
  />

  {/* LEATHER TEXTURE */}
  <div
    className="absolute inset-0 bg-cover bg-center bg-no-repeat"
    style={{
      backgroundImage: "url('/images/leather.jpg')",
      opacity: 0.04,
      mixBlendMode: "soft-light",
    }}
  />
</div>

      {/* PAGE CONTENT */}
      <div className="relative z-10">
        <Navbar />

        {/* LANGUAGE BUTTONS */}
        <div className="relative z-50 mx-auto flex max-w-5xl justify-end px-5 pt-7">
          <div className="inline-flex border border-[#8a5a35]/40 bg-[#f5f1eb] p-1">
            <button
              type="button"
              onClick={() => setLanguage("en")}
              aria-pressed={language === "en"}
              className={`cursor-pointer px-5 py-2 text-sm font-semibold transition ${
                language === "en"
                  ? "bg-[#4a2c20] text-white"
                  : "text-[#4a2c20] hover:bg-[#8a5a35]/10"
              }`}
            >
              English
            </button>

            <button
              type="button"
              onClick={() => setLanguage("sw")}
              aria-pressed={language === "sw"}
              className={`cursor-pointer px-5 py-2 text-sm font-semibold transition ${
                language === "sw"
                  ? "bg-[#4a2c20] text-white"
                  : "text-[#4a2c20] hover:bg-[#8a5a35]/10"
              }`}
            >
              Kiswahili
            </button>
          </div>
        </div>

        {/* BOOK PAGE */}
        <article className="relative mx-auto my-10 max-w-5xl border border-white/20 bg-[#f8f4ec]/75 backdrop-blur-[2px] px-7 py-12 shadow-[0_25px_80px_rgba(0,0,0,0.35)] sm:my-14 sm:px-14 sm:py-16 lg:px-24">

          <header className="border-b border-[#8a5a35]/35 pb-9 text-center">
            <p className="text-xs font-bold tracking-[0.25em] text-[#8a5a35]">
              {data.label}
            </p>

            <h1 className="mt-7 font-serif text-5xl font-bold leading-tight sm:text-6xl">
              {data.title}
            </h1>

            <p className="mx-auto mt-6 max-w-2xl font-serif text-lg italic leading-8 text-[#6b5548]">
              {data.subtitle}
            </p>

            <div className="mx-auto mt-8 h-px w-24 bg-[#8a5a35]" />

            <p className="mt-5 text-[10px] font-semibold tracking-[0.2em] text-[#8a5a35]">
              KILIMANJARO INTERNATIONAL LEATHER INDUSTRIES CO. LTD
            </p>
          </header>

          {/* CHAPTER ONE */}
          <section className="pt-12">
            <p className="text-center text-xs font-bold tracking-[0.25em] text-[#8a5a35]">
              {data.chapter1}
            </p>

            <h2 className="mt-4 text-center font-serif text-3xl font-bold sm:text-4xl">
              {data.historyTitle}
            </h2>

            <div className="mx-auto mb-9 mt-5 h-px w-16 bg-[#8a5a35]/60" />

            <div className="mx-auto max-w-3xl space-y-6 font-serif text-[17px] leading-[2] text-[#49382e] sm:text-lg">
              {data.history.map((paragraph, index) => (
                <p
                  key={index}
                  className={
                    index === 0
                      ? "first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:text-5xl first-letter:font-bold first-letter:text-[#8a5a35]"
                      : ""
                  }
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </section>

          {/* CHAPTER TWO */}
          <section className="mt-16 border-t border-[#8a5a35]/25 pt-12">
            <p className="text-center text-xs font-bold tracking-[0.25em] text-[#8a5a35]">
              {data.chapter2}
            </p>

            <h2 className="mt-4 text-center font-serif text-3xl font-bold sm:text-4xl">
              {data.operationsTitle}
            </h2>

            <div className="mx-auto mb-9 mt-5 h-px w-16 bg-[#8a5a35]/60" />

            <div className="mx-auto max-w-3xl space-y-6 font-serif text-[17px] leading-[2] text-[#49382e] sm:text-lg">
              {data.operations.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </section>

          {/* CHAPTER THREE */}
          <section className="mt-16 border-t border-[#8a5a35]/25 pt-12">
            <p className="text-center text-xs font-bold tracking-[0.25em] text-[#8a5a35]">
              {data.chapter3}
            </p>

            <h2 className="mt-4 text-center font-serif text-3xl font-bold sm:text-4xl">
              {data.contributionTitle}
            </h2>

            <div className="mx-auto mb-9 mt-5 h-px w-16 bg-[#8a5a35]/60" />

            <div className="mx-auto max-w-3xl space-y-6 font-serif text-[17px] leading-[2] text-[#49382e] sm:text-lg">
              {data.contribution.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className="mx-auto mt-10 max-w-3xl border-y border-[#8a5a35]/30 py-7">
              <h3 className="font-serif text-xl font-bold">
                {data.valuesTitle}
              </h3>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {data.values.map((value) => (
                  <p
                    key={value}
                    className="font-serif text-base leading-7 text-[#49382e]"
                  >
                    — {value}
                  </p>
                ))}
              </div>
            </div>
          </section>

          {/* CLOSING */}
          <footer className="mt-16 border-t border-[#8a5a35]/35 pt-10 text-center">
            <p className="text-xs font-bold tracking-[0.25em] text-[#8a5a35]">
              {data.closingTitle}
            </p>

            <h2 className="mt-5 font-serif text-3xl font-bold sm:text-4xl">
              {data.slogan}
            </h2>

            <p className="mt-4 font-serif text-base italic leading-8 text-[#6b5548]">
              {data.closing}
            </p>

            <p className="mt-10 text-xs tracking-[0.2em] text-[#8a5a35]">
              KLICL
            </p>
          </footer>
        </article>
      </div>
    </main>
  );
}
