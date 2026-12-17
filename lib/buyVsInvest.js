// lib/buyVsInvest.js
// Buy a home vs. rent an equivalent home and invest the difference.
//
// Both sides are modeled month by month and measured in the same units: net worth
// after selling the home / liquidating investments and paying taxes on gains.
//
//   BUY side   = home value - mortgage balance - selling costs
//                + any "buyer portfolio" (if renting would cost MORE than owning,
//                  the buyer invests that monthly surplus)
//   INVEST side = portfolio built from (down payment + closing costs) up front,
//                plus every month's (cost of owning - rent) when owning costs more
//                (if renting costs more than owning, the renter draws from the portfolio)
//
// Investment gains are taxed at `capGainsRate` when liquidated (end of horizon).
// Home sale gains are NOT taxed: most primary residences fall under the $250k/$500k
// exclusion. This is stated on the page.

export const BVI_DEFAULTS = {
  homePrice: 450000,
  downPayment: 90000,
  closingCostRate: 3,       // buyer closing costs, % of price
  mortgageRate: 6.9,
  mortgageTerm: 30,
  propertyTaxRate: 1.2,     // % of home value per year
  homeInsurance: 1800,      // $ per year, grows with home value
  maintenanceRate: 1.0,     // % of home value per year
  hoaMonthly: 0,
  homeAppreciationRate: 3.5,
  sellingCostRate: 6,       // % of sale price
  monthlyRent: 2600,
  rentIncreaseRate: 3.0,
  investmentReturn: 7.0,    // nominal annual, before tax on gains
  capGainsRate: 15,         // tax on investment gains when liquidated
  mortgageTaxBenefitRate: 0, // 0 if you take the standard deduction
  yearsToCompare: 10,
};

function monthlyRate(annualPct) {
  return Math.pow(1 + annualPct / 100, 1 / 12) - 1;
}

function afterTax(value, basis, capGainsRate) {
  const gain = Math.max(0, value - basis);
  return value - gain * (capGainsRate / 100);
}

// Returns { yearlyData, final, breakEvenYear, monthlyOwnerCost, monthlyPI, ... }
export function calcBuyVsInvest(raw) {
  const p = { ...BVI_DEFAULTS, ...raw };
  const years = Math.max(1, Math.min(30, Math.round(p.yearsToCompare)));

  const closingCosts = p.homePrice * p.closingCostRate / 100;
  const loanAmount = Math.max(0, p.homePrice - p.downPayment);
  const mRate = p.mortgageRate / 100 / 12;
  const nPay = p.mortgageTerm * 12;

  let monthlyPI = 0;
  if (loanAmount > 0) {
    monthlyPI = mRate > 0
      ? loanAmount * (mRate * Math.pow(1 + mRate, nPay)) / (Math.pow(1 + mRate, nPay) - 1)
      : loanAmount / nPay;
  }

  const invM = monthlyRate(p.investmentReturn);
  const appM = monthlyRate(p.homeAppreciationRate);
  const rentM = monthlyRate(p.rentIncreaseRate);

  let balance = loanAmount;
  let homeValue = p.homePrice;
  let rent = p.monthlyRent;

  // Investor starts with the cash that buying would have consumed.
  let investPortfolio = p.downPayment + closingCosts;
  let investBasis = investPortfolio;
  // Buyer only holds a portfolio if owning is cheaper than renting.
  let buyerPortfolio = 0;
  let buyerBasis = 0;

  const startOwnerCost = monthlyPI
    + (p.homePrice * p.propertyTaxRate / 100) / 12
    + p.homeInsurance / 12
    + (p.homePrice * p.maintenanceRate / 100) / 12
    + p.hoaMonthly;

  const yearlyData = [];

  for (let month = 1; month <= years * 12; month++) {
    // Mortgage
    const interest = balance * mRate;
    const principal = balance > 0 ? Math.min(Math.max(monthlyPI - interest, 0), balance) : 0;
    balance -= principal;
    const piPaid = interest + principal;

    // Owner costs scale with home value; HOA flat.
    const taxes = homeValue * p.propertyTaxRate / 100 / 12;
    const insurance = (p.homeInsurance / 12) * (homeValue / p.homePrice);
    const maintenance = homeValue * p.maintenanceRate / 100 / 12;
    const taxBenefit = interest * (p.mortgageTaxBenefitRate / 100);
    const ownerCost = piPaid + taxes + insurance + maintenance + p.hoaMonthly - taxBenefit;

    // Grow existing portfolios for the month, then add the month's flows.
    investPortfolio *= (1 + invM);
    buyerPortfolio *= (1 + invM);

    const diff = ownerCost - rent; // >0: owning costs more; renter invests the gap
    if (diff >= 0) {
      investPortfolio += diff;
      investBasis += diff;
    } else {
      // Renting costs more; the renter draws the shortfall from the portfolio,
      // and the buyer invests the surplus.
      const draw = -diff;
      const drawn = Math.min(draw, investPortfolio);
      const basisShare = investPortfolio > 0 ? investBasis * (drawn / investPortfolio) : 0;
      investPortfolio -= drawn;
      investBasis -= basisShare;
      buyerPortfolio += draw;
      buyerBasis += draw;
    }

    homeValue *= (1 + appM);
    rent *= (1 + rentM);

    if (month % 12 === 0) {
      const sellCosts = homeValue * p.sellingCostRate / 100;
      const homeEquityNet = homeValue - balance - sellCosts;
      const buyerPortfolioNet = afterTax(buyerPortfolio, buyerBasis, p.capGainsRate);
      const investNet = afterTax(investPortfolio, investBasis, p.capGainsRate);
      const buyNetWorth = homeEquityNet + buyerPortfolioNet;
      yearlyData.push({
        year: month / 12,
        homeValue: Math.round(homeValue),
        mortgageBalance: Math.round(balance),
        homeEquityNet: Math.round(homeEquityNet),
        buyerPortfolio: Math.round(buyerPortfolioNet),
        buyNetWorth: Math.round(buyNetWorth),
        investPortfolioGross: Math.round(investPortfolio),
        investNetWorth: Math.round(investNet),
        investContributions: Math.round(investBasis),
        monthlyOwnerCost: Math.round(ownerCost),
        monthlyRent: Math.round(rent / (1 + rentM)),
        advantage: Math.round(investNet - buyNetWorth), // >0 => investing wins
      });
    }
  }

  const final = yearlyData[yearlyData.length - 1];
  // First year after which investing is ahead AND stays ahead is overkill; report the
  // first crossover in either direction relative to year 1's leader.
  let crossoverYear = null;
  for (let i = 1; i < yearlyData.length; i++) {
    if ((yearlyData[i].advantage > 0) !== (yearlyData[i - 1].advantage > 0)) {
      crossoverYear = yearlyData[i].year;
      break;
    }
  }

  return {
    yearlyData,
    final,
    crossoverYear,
    closingCosts: Math.round(closingCosts),
    cashInvestedUpfront: Math.round(p.downPayment + closingCosts),
    monthlyPI: Math.round(monthlyPI),
    startOwnerCost: Math.round(startOwnerCost),
    loanAmount,
    investingWins: final.advantage > 0,
  };
}

// The investment return (annual %) at which both strategies finish level.
// Returns { rate, status } where status is 'ok' | 'always-buy' | 'always-invest'.
export function findBreakEvenReturn(raw, lo = 0, hi = 25) {
  const adv = (r) => calcBuyVsInvest({ ...raw, investmentReturn: r }).final.advantage;
  const aLo = adv(lo);
  const aHi = adv(hi);
  if (aLo > 0) return { rate: lo, status: 'always-invest' };   // beats buying even at 0%
  if (aHi < 0) return { rate: hi, status: 'always-buy' };      // buying wins even at 25%
  let a = lo, b = hi;
  for (let i = 0; i < 40; i++) {
    const mid = (a + b) / 2;
    if (adv(mid) > 0) b = mid; else a = mid;
  }
  return { rate: (a + b) / 2, status: 'ok' };
}

// Grid: rows = horizons, columns = investment returns. Cell = advantage of investing.
export function sensitivityGrid(raw, horizons = [5, 10, 15, 20], returns = [4, 6, 8, 10]) {
  return horizons.map(years => ({
    years,
    cells: returns.map(r => {
      const res = calcBuyVsInvest({ ...raw, yearsToCompare: years, investmentReturn: r });
      return { rate: r, advantage: res.final.advantage };
    }),
  }));
}
