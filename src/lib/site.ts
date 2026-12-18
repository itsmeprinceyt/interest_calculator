export const authorName = "ItsMe Prince";
export const authorUrl = "https://www.itsmeprince.com";

export const siteName = `Interest Calculator by ${authorName}`;

/**
 * Public origin of the deployed site, used for canonical URLs, sitemap,
 * robots and Open Graph metadata. Set NEXT_PUBLIC_SITE_URL in production.
 */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? authorUrl).replace(
  /\/+$/,
  "",
);

export const siteTitle =
  "Interest Calculator by ItsMe Prince | Compound Interest Calculator (INR)";

export const siteDescription =
  "Free compound interest calculator by ItsMe Prince in rupees (INR). Enter principal, interest rate and duration to see total interest, final amount, daily and monthly earnings, effective annual yield and a growth chart.";

export const siteKeywords = [
  "Interest Calculator by ItsMe Prince",
  "ItsMe Prince",
  "compound interest calculator",
  "compound interest calculator India",
  "compound interest calculator INR",
  "interest calculator",
  "investment calculator",
  "daily compound interest calculator",
  "monthly compound interest calculator",
  "effective annual yield calculator",
  "CI calculator",
  "maturity amount calculator",
];

export const faqs = [
  {
    q: "How is compound interest calculated?",
    a: "Compound interest uses the formula A = P × (1 + r / n)^(n × t), where P is the principal amount, r is the annual interest rate as a decimal, n is the number of compounding periods per year and t is the time in years. The interest earned is the final amount A minus the principal P.",
  },
  {
    q: "How does compounding frequency affect my returns?",
    a: "The more often interest is compounded, the more you earn at the same nominal rate, because interest is added to the balance sooner and then earns interest itself. Daily compounding gives the highest return, followed by monthly, quarterly, half-yearly and yearly.",
  },
  {
    q: "What is the difference between nominal rate and effective annual yield?",
    a: "The nominal rate is the quoted annual interest rate. The effective annual yield (EAR) is (1 + r / n)^n − 1, which shows the actual annual growth once compounding is included. It is always equal to or higher than the nominal rate and rises as compounding becomes more frequent.",
  },
  {
    q: "Does this calculator account for taxes and inflation?",
    a: "No. The projections are illustrative estimates before taxes, fees, TDS and inflation, and they do not constitute financial advice. Use them as a guide and consult a qualified advisor before investing.",
  },
  {
    q: "Is this compound interest calculator free to use?",
    a: "Yes. The calculator is completely free, requires no sign-up and runs entirely in your browser. It supports amounts in Indian rupees (INR) with daily, monthly, quarterly, half-yearly and yearly compounding.",
  },
];
