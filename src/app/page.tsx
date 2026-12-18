import Image from "next/image";
import Calculator from "./calculator";
import {
  authorName,
  authorUrl,
  faqs,
  siteDescription,
  siteName,
  siteUrl,
} from "@/lib/site";

const authorPerson = {
  "@type": "Person",
  "@id": `${authorUrl}/#person`,
  name: authorName,
  url: authorUrl,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    authorPerson,
    {
      "@type": "WebApplication",
      "@id": `${siteUrl}/#app`,
      name: siteName,
      url: `${siteUrl}/`,
      description: siteDescription,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      inLanguage: "en-IN",
      isAccessibleForFree: true,
      author: { "@id": `${authorUrl}/#person` },
      creator: { "@id": `${authorUrl}/#person` },
      publisher: { "@id": `${authorUrl}/#person` },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "INR",
      },
      sameAs: [authorUrl],
    },
    {
      "@type": "FAQPage",
      "@id": `${siteUrl}/#faq`,
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.a,
        },
      })),
    },
  ],
};

export default function Page() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-neutral-950 px-4 py-6 text-neutral-100 font-[system-ui] sm:px-6 sm:py-12">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <header className="mb-8 border-b border-neutral-700 pb-5 sm:mb-10 sm:pb-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <Image
                src="/logo.svg"
                alt={`${siteName} logo`}
                width={44}
                height={44}
                priority
                unoptimized
                className="h-10 w-10 shrink-0 sm:h-11 sm:w-11"
              />
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500 sm:text-[11px] sm:tracking-widest">
                  {siteName}
                </p>
                <h1 className="mt-0.5 font-serif text-xl font-semibold tracking-tight text-neutral-50 sm:mt-1 sm:text-3xl">
                  Compound Interest Calculator
                </h1>
              </div>
            </div>
            <div className="hidden shrink-0 text-right sm:block">
              <p className="text-[11px] uppercase tracking-widest text-neutral-500">
                Currency
              </p>
              <p className="font-serif text-lg font-semibold text-neutral-100">
                INR ₹
              </p>
            </div>
          </div>
        </header>

        <Calculator />

        {/* SEO content */}
        <section
          className="mt-10 grid gap-6 sm:mt-12"
          aria-labelledby="how-compound-interest-works"
        >
          <div className="border border-neutral-800 bg-neutral-900 px-4 py-5 sm:px-6 sm:py-6">
            <h2
              id="how-compound-interest-works"
              className="font-serif text-lg font-semibold tracking-tight text-neutral-50 sm:text-xl"
            >
              How compound interest works
            </h2>
            <p className="mt-2 text-sm leading-6 text-neutral-400">
              Compound interest is interest earned on both your original
              principal and on the interest already added to it. Each
              compounding period, the accumulated interest joins the balance, so
              your money grows faster than with simple interest — the longer
              the term and the more frequent the compounding, the bigger the
              effect.
            </p>
            <h3 className="mt-5 text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
              Worked example
            </h3>
            <p className="mt-2 text-sm leading-6 text-neutral-400">
              Invest ₹1,00,000 at 10% per year for 5 years, compounded yearly:
              A = 1,00,000 × (1 + 0.10 / 1)^(1 × 5) ={" "}
              <span className="text-neutral-200">₹1,61,051</span>. That is{" "}
              <span className="text-emerald-500">₹61,051</span> of interest,
              compared with ₹50,000 from simple interest over the same period.
            </p>
            <h3 className="mt-5 text-[11px] font-semibold uppercase tracking-widest text-neutral-400">
              Compounding frequencies compared
            </h3>
            <p className="mt-2 text-sm leading-6 text-neutral-400">
              At the same nominal rate, daily compounding produces a slightly
              higher effective annual yield than monthly, quarterly,
              half-yearly or yearly compounding. Use the calculator above to
              switch between frequencies and compare the final amount, daily
              earnings and effective yield for your own numbers.
            </p>
          </div>

          <div
            className="border border-neutral-800 bg-neutral-900 px-4 py-5 sm:px-6 sm:py-6"
            aria-labelledby="faq"
          >
            <h2
              id="faq"
              className="font-serif text-lg font-semibold tracking-tight text-neutral-50 sm:text-xl"
            >
              Frequently asked questions
            </h2>
            <div className="mt-3 divide-y divide-neutral-800">
              {faqs.map((f) => (
                <details key={f.q} className="group py-3">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-sm font-medium text-neutral-200 [&::-webkit-details-marker]:hidden">
                    <span>{f.q}</span>
                    <span
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 text-neutral-500 transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-2 text-sm leading-6 text-neutral-400">
                    {f.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <footer className="mt-10 border-t border-neutral-700 pt-4 text-center text-[11px] text-neutral-600">
          <p>
            {siteName} ·{" "}
            <a
              href={authorUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-neutral-400 underline-offset-2 transition-colors hover:text-emerald-500 hover:underline"
            >
              www.itsmeprince.com
            </a>
          </p>
          <p className="mt-1">
            Figures are illustrative projections and do not constitute financial
            advice.
          </p>
        </footer>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </main>
  );
}
