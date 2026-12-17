// pages/buy-vs-invest-calculator.jsx
import Head from 'next/head';
import BuyVsInvestCalculator from '../components/calculators/BuyVsInvestCalculator';
import { FAQAccordion, RelatedCalcs, ShareBar } from '../components/ui';
import AdSlot from '../components/ads/AdSlot';
import { buildFAQSchema, buildCalculatorSchema, SITE_URL } from '../lib/seo';

const PAGE_TITLE = 'Buy vs. Invest Calculator — Buy a Home or Rent & Invest the Difference?';
const PAGE_DESC = 'Compare buying a home with renting and investing the down payment and monthly savings. See the break-even investment return, after-tax net worth, and how the answer changes with market returns and how long you stay.';
const PAGE_URL = `${SITE_URL}/buy-vs-invest-calculator`;

const FAQS = [
  { question: 'What does "rent and invest the difference" mean?', answer: "It means that instead of buying, you rent a comparable home and invest the money buying would have tied up: first the down payment and closing costs, then every month the amount by which owning would have cost more than your rent. This calculator tracks that portfolio against the net worth you would build by buying, so you can compare the two paths in the same terms." },
  { question: 'What is the break-even investment return?', answer: "It is the annual return your portfolio would need to earn for renting and investing to finish level with buying over your chosen time horizon. If you expect to earn more than that number, investing comes out ahead on your inputs. If you expect less, buying does. It is a more useful number than a single winner, because nobody knows what returns will be." },
  { question: 'How is this different from the Rent vs. Buy calculator?', answer: "The Rent vs. Buy calculator is built around the housing decision and its break-even year. This one is built around the investing side: it solves for the return your portfolio needs, shows a grid of outcomes across returns and time horizons, taxes investment gains, and treats both directions fairly. If rent is higher than the cost of owning, the buyer is the one who invests the savings." },
  { question: 'Are investment gains taxed in this calculator?', answer: "Yes. Gains on the investment portfolio are taxed at the rate you set (15% by default, a common long-term capital gains rate) when the portfolio is sold at the end of the period. Gains on the home are not taxed, which assumes your sale qualifies for the U.S. primary-residence exclusion. That exclusion has limits, so gains above them could be taxable. Tax rules vary, so check with a tax professional." },
  { question: 'Does the calculator include the mortgage interest deduction?', answer: "Only if you tell it to. Most households take the standard deduction and get no benefit from deducting mortgage interest, so the default is 0%. If you itemize, enter your marginal tax rate and the calculator reduces your monthly cost of owning by that share of the interest you pay each month." },
  { question: 'What return should I assume for investments?', answer: "There is no right answer, which is why the calculator shows the break-even return and a what-if grid. Stock-heavy portfolios have historically averaged higher returns than bond-heavy ones, but with large swings from year to year and no guarantee about the future. A cautious approach is to test a range, for example 4% to 8%, and see whether your conclusion holds across it." },
  { question: 'Is a home purchase only a financial decision?', answer: "No. Buying gives stability, control over your space, and a payment that is mostly fixed. Renting gives flexibility and less risk tied to one property. Investing the difference also takes discipline: the plan only works if the money actually goes into investments every month. This calculator measures the financial side only." },
];

export default function BuyVsInvestPage() {
  return (
    <>
      <Head>
        <title>{PAGE_TITLE} | LifeCalc</title>
        <meta name="description" content={PAGE_DESC} />
        <meta name="keywords" content="buy vs invest calculator, rent and invest the difference, should I buy a house or invest, buy a home or invest calculator, rent vs buy invest the difference, break even investment return" />
        <meta property="og:title" content={PAGE_TITLE} />
        <meta property="og:description" content={PAGE_DESC} />
        <meta property="og:type" content="website" />
        <link rel="canonical" href={PAGE_URL} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFAQSchema(FAQS)) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildCalculatorSchema({ name: PAGE_TITLE, description: PAGE_DESC, url: PAGE_URL })) }} />
      </Head>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-3">
          <a href="/" className="hover:text-brand-600 transition-colors">Home</a>
          <span>/</span>
          <span className="text-slate-800 font-medium">Buy vs. Invest Calculator</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 mb-2">🏠 vs 📈 Buy vs. Invest Calculator</h1>
            <p className="text-slate-600 max-w-2xl">{PAGE_DESC}</p>
          </div>
          <div className="shrink-0"><ShareBar title={PAGE_TITLE} url={PAGE_URL} /></div>
        </div>

        <div className="flex justify-center mb-8"><AdSlot type="leaderboard" /></div>

        <BuyVsInvestCalculator />

        <div className="flex justify-center my-10"><AdSlot type="rectangle" /></div>

        <article className="max-w-4xl mx-auto mt-12">
          <div className="calc-card mb-6">
            <h2 className="text-2xl font-display font-bold text-slate-900 mb-4">The Question Behind "Should I Buy?"</h2>
            <p className="text-slate-600 leading-relaxed mb-4">
              Buying a home ties up a large amount of cash in one asset. The down payment, the closing costs, and the extra monthly cost of owning compared with renting could all be invested elsewhere. So the real comparison is not "buy or throw money away on rent." It is <strong>"buy, or rent and invest what buying would have cost."</strong>
            </p>
            <p className="text-slate-600 leading-relaxed mb-4">
              This calculator models both paths month by month and compares the net worth each one produces, after selling costs on the home and after tax on investment gains. It also solves for the <strong>break-even investment return</strong>: the annual return your portfolio would need to earn to match buying. That turns a question nobody can answer ("what will the market do?") into one you can judge ("do I expect to beat 7.6% a year?").
            </p>
            <p className="text-slate-600 leading-relaxed">
              Both directions are handled. When owning costs more than renting, the renter invests the gap. When renting costs more, the buyer invests the savings, so neither side gets the benefit of the other's cash flow.
            </p>
          </div>

          <div className="calc-card mb-6">
            <h2 className="text-2xl font-display font-bold text-slate-900 mb-4">What Moves the Answer</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { icon: '💸', title: 'The gap between owning and renting', desc: 'The bigger the monthly difference, the more the renter has to invest, and the more any market return matters. When rent is close to the cost of owning, buying has an easier time.' },
                { icon: '📅', title: 'How long you stay', desc: 'Closing costs and selling costs are paid once, so they weigh heavily on short stays. Over many years they matter less and mortgage paydown and appreciation do more of the work.' },
                { icon: '📈', title: 'Investment return', desc: 'Returns are the biggest unknown. That is why the what-if tab shows results across several returns instead of one forecast.' },
                { icon: '🏘️', title: 'Home appreciation', desc: 'Homes in different markets appreciate at very different rates, and past appreciation does not guarantee future appreciation. Try a low and a high number for your area.' },
                { icon: '🧾', title: 'Taxes', desc: 'Investment gains are taxed when sold in this model. Home gains usually are not, within the primary-residence exclusion. Together these can shift results noticeably over long periods.' },
                { icon: '🧠', title: 'Discipline', desc: 'The renting path only works if the difference actually gets invested every month. A calculator can assume that. Real life makes it harder.' },
              ].map((item, i) => (
                <div key={i} className="flex gap-3 p-4 bg-slate-50 rounded-xl">
                  <span className="text-xl shrink-0">{item.icon}</span>
                  <div>
                    <p className="font-semibold text-slate-900 text-sm mb-1">{item.title}</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="calc-card mb-6">
            <h2 className="text-2xl font-display font-bold text-slate-900 mb-4">Example Scenarios</h2>
            <p className="text-xs text-slate-500 mb-4">Calculated with this tool using the inputs shown. Anything not listed uses the calculator defaults (3% closing costs, 6% selling costs, 1.2% property tax, 1% maintenance, 3% annual rent increase, 15% tax on investment gains, no mortgage interest deduction, 7% investment return). Your results will differ.</p>
            <div className="space-y-5">
              <div className="border-l-4 border-blue-400 pl-4">
                <h3 className="font-semibold text-slate-900 mb-1">Starter home, staying 15 years</h3>
                <p className="text-sm text-slate-600 leading-relaxed">$300,000 home, $60,000 down, 6.5% rate, $1,900 rent, 3.5% appreciation. <strong>Buying finishes about $111,000 ahead.</strong> The break-even investment return is about 10.4% a year, which is a high bar to clear.</p>
              </div>
              <div className="border-l-4 border-purple-400 pl-4">
                <h3 className="font-semibold text-slate-900 mb-1">Expensive market, staying 5 years</h3>
                <p className="text-sm text-slate-600 leading-relaxed">$900,000 home, $180,000 down, 7% rate, $3,800 rent, 2.5% appreciation. Owning costs about $6,590 a month at the start against $3,800 in rent. <strong>Renting and investing finishes about $181,000 ahead</strong>, and it wins even if the portfolio earns nothing.</p>
              </div>
              <div className="border-l-4 border-green-400 pl-4">
                <h3 className="font-semibold text-slate-900 mb-1">Rent close to the cost of owning, staying 10 years</h3>
                <p className="text-sm text-slate-600 leading-relaxed">$350,000 home, $70,000 down, 6.5% rate, $2,600 rent, 3.5% appreciation. Owning costs about $2,561 a month, slightly less than rent. <strong>Buying finishes about $170,000 ahead</strong> and the portfolio would need to earn around 17% a year to catch up.</p>
              </div>
            </div>
          </div>

          <div className="calc-card mb-6 bg-slate-50">
            <h2 className="text-xl font-display font-bold text-slate-900 mb-3">What This Calculator Leaves Out</h2>
            <ul className="text-sm text-slate-600 space-y-2 leading-relaxed list-disc pl-5">
              <li>Taxes on home gains above the primary-residence exclusion, and state or local taxes on investments.</li>
              <li>Refinancing, extra mortgage payments, and changes in your income or household.</li>
              <li>Market swings along the way. The model uses a steady average return, but real returns arrive unevenly, and the timing of a sale or a downturn can change the outcome.</li>
              <li>Non-financial value: stability, control over your space, or the flexibility to move.</li>
            </ul>
            <p className="text-xs text-slate-500 mt-4">LifeCalc provides calculators for educational purposes only. Results are estimates and are not financial, tax, or investment advice. Consider speaking with a licensed professional about your situation.</p>
          </div>
        </article>

        <div className="max-w-4xl mx-auto mt-10">
          <h2 className="text-2xl font-display font-bold text-slate-900 mb-6">Frequently Asked Questions</h2>
          <FAQAccordion faqs={FAQS} />
        </div>

        <div className="max-w-4xl mx-auto mt-12">
          <h2 className="text-xl font-display font-bold text-slate-900 mb-4">Related Calculators</h2>
          <RelatedCalcs current="buyvsinvest" />
        </div>

        <div className="flex justify-center mt-10"><AdSlot type="leaderboard" /></div>
      </div>
    </>
  );
}
