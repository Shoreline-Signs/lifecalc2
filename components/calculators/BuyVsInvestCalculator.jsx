// components/calculators/BuyVsInvestCalculator.jsx
import { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { formatCurrency } from '../../lib/calculations';
import { useLocalStorage } from '../../lib/useLocalStorage';
import { calcBuyVsInvest, findBreakEvenReturn, sensitivityGrid, BVI_DEFAULTS } from '../../lib/buyVsInvest';
import { InputField, SliderField, BreakdownRow } from '../ui';
import AdSlot from '../ads/AdSlot';

export default function BuyVsInvestCalculator() {
  const [inputs, setInputs, clearInputs] = useLocalStorage('buyvsinvest-inputs', BVI_DEFAULTS);
  const [activeTab, setActiveTab] = useState('summary');

  const num = useMemo(
    () => Object.fromEntries(Object.entries({ ...BVI_DEFAULTS, ...inputs }).map(([k, v]) => [k, Number(v) || 0])),
    [inputs]
  );

  const valid = num.homePrice > 0 && num.downPayment >= 0 && num.downPayment <= num.homePrice && num.mortgageTerm > 0;

  const results = useMemo(() => (valid ? calcBuyVsInvest(num) : null), [num, valid]);
  const breakEven = useMemo(() => (valid ? findBreakEvenReturn(num) : null), [num, valid]);
  const grid = useMemo(() => {
    if (!valid) return null;
    const horizons = [5, 10, 15, 20];
    if (!horizons.includes(num.yearsToCompare)) horizons.push(num.yearsToCompare);
    horizons.sort((a, b) => a - b);
    return sensitivityGrid(num, horizons, [4, 6, 8, 10]);
  }, [num, valid]);

  const handleChange = (field) => (e) => setInputs(prev => ({ ...prev, [field]: e.target.value }));
  const final = results?.final;
  const investWins = results?.investingWins;
  const years = Math.round(num.yearsToCompare);
  const gap = final ? Math.abs(final.advantage) : 0;

  return (
    <div className="animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Inputs */}
        <div className="lg:col-span-1 space-y-4">
          <div className="calc-card">
            <h2 className="text-lg font-display font-bold text-slate-900 mb-5 flex items-center gap-2"><span>🏠</span> If You Buy</h2>
            <InputField label="Home Price" name="homePrice" value={inputs.homePrice} onChange={handleChange('homePrice')} prefix="$" min={1} step={5000} />
            <InputField label="Down Payment" name="downPayment" value={inputs.downPayment} onChange={handleChange('downPayment')} prefix="$" min={0} step={1000}
              helper={num.homePrice > 0 ? `${((num.downPayment / num.homePrice) * 100).toFixed(1)}% down` : ''}
              error={num.downPayment > num.homePrice ? 'Down payment cannot exceed the home price' : undefined} />
            <SliderField label="Closing Costs" name="closingCostRate" value={inputs.closingCostRate} onChange={handleChange('closingCostRate')} min={0} max={6} step={0.1} suffix="% of price" />
            <SliderField label="Mortgage Rate" name="mortgageRate" value={inputs.mortgageRate} onChange={handleChange('mortgageRate')} min={2} max={12} step={0.05} suffix="%" />
            <div className="mb-4">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Loan Term</label>
              <div className="grid grid-cols-3 gap-2">
                {[15, 20, 30].map(t => (
                  <button key={t} onClick={() => setInputs(p => ({ ...p, mortgageTerm: t }))}
                    className={`py-2 rounded-lg text-xs font-medium transition-all ${Number(inputs.mortgageTerm) === t ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                    {t} yr
                  </button>
                ))}
              </div>
            </div>
            <SliderField label="Property Tax" name="propertyTaxRate" value={inputs.propertyTaxRate} onChange={handleChange('propertyTaxRate')} min={0.3} max={3} step={0.05} suffix="% / yr" />
            <InputField label="Annual Home Insurance" name="homeInsurance" value={inputs.homeInsurance} onChange={handleChange('homeInsurance')} prefix="$" />
            <SliderField label="Maintenance" name="maintenanceRate" value={inputs.maintenanceRate} onChange={handleChange('maintenanceRate')} min={0.5} max={3} step={0.1} suffix="% of value / yr" />
            <InputField label="Monthly HOA (if any)" name="hoaMonthly" value={inputs.hoaMonthly} onChange={handleChange('hoaMonthly')} prefix="$" />
            <SliderField label="Home Appreciation" name="homeAppreciationRate" value={inputs.homeAppreciationRate} onChange={handleChange('homeAppreciationRate')} min={-2} max={8} step={0.1} suffix="% / yr" />
            <SliderField label="Selling Costs" name="sellingCostRate" value={inputs.sellingCostRate} onChange={handleChange('sellingCostRate')} min={0} max={10} step={0.5} suffix="% of sale price" />
          </div>

          <div className="calc-card">
            <h2 className="text-lg font-display font-bold text-slate-900 mb-5 flex items-center gap-2"><span>🏢</span> If You Rent &amp; Invest</h2>
            <InputField label="Monthly Rent (equivalent home)" name="monthlyRent" value={inputs.monthlyRent} onChange={handleChange('monthlyRent')} prefix="$" min={0} step={50} />
            <SliderField label="Annual Rent Increase" name="rentIncreaseRate" value={inputs.rentIncreaseRate} onChange={handleChange('rentIncreaseRate')} min={0} max={8} step={0.1} suffix="%" />
            <SliderField label="Investment Return" name="investmentReturn" value={inputs.investmentReturn} onChange={handleChange('investmentReturn')} min={0} max={14} step={0.1} suffix="% / yr" />
            <SliderField label="Tax on Investment Gains" name="capGainsRate" value={inputs.capGainsRate} onChange={handleChange('capGainsRate')} min={0} max={30} step={1} suffix="%" />
          </div>

          <div className="calc-card">
            <h2 className="text-lg font-display font-bold text-slate-900 mb-5 flex items-center gap-2"><span>📊</span> Assumptions</h2>
            <SliderField label="Mortgage Interest Tax Benefit" name="mortgageTaxBenefitRate" value={inputs.mortgageTaxBenefitRate} onChange={handleChange('mortgageTaxBenefitRate')} min={0} max={37} step={1} suffix="%" />
            <p className="text-xs text-slate-400 -mt-2 mb-4">Leave at 0% if you take the standard deduction, which is most households.</p>
            <div className="mb-4">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Compare Over</label>
              <div className="grid grid-cols-4 gap-2">
                {[3, 5, 7, 10, 15, 20, 25, 30].map(y => (
                  <button key={y} onClick={() => setInputs(p => ({ ...p, yearsToCompare: y }))}
                    className={`py-2 rounded-lg text-xs font-medium transition-all ${Number(inputs.yearsToCompare) === y ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                    {y}yr
                  </button>
                ))}
              </div>
            </div>
            <button onClick={() => clearInputs()} className="btn-secondary w-full text-sm mt-2">Reset</button>
          </div>
        </div>

        {/* Results */}
        <div className="lg:col-span-2 space-y-4">
          {!valid && (
            <div className="calc-card text-center text-slate-500 py-12">Enter a home price, and a down payment no larger than the price, to see results.</div>
          )}
          {results && final && breakEven && (
            <>
              <div className={`rounded-2xl p-6 text-white ${investWins ? 'bg-gradient-to-br from-purple-600 to-purple-800' : 'bg-gradient-to-br from-brand-600 to-brand-800'}`}>
                <div className="text-center mb-6">
                  <p className="text-sm font-semibold opacity-80 uppercase tracking-wider mb-2">After {years} Years</p>
                  <p className="text-4xl font-display font-bold mb-1">{investWins ? '📈 Renting & Investing Wins' : '🏠 Buying Wins'}</p>
                  <p className="text-sm opacity-80">
                    {investWins
                      ? `Investing the difference ends ${formatCurrency(gap)} ahead of buying`
                      : `Buying ends ${formatCurrency(gap)} ahead of renting and investing`}
                  </p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="text-center"><p className="text-xs opacity-70 mb-1">Monthly Cost to Own</p><p className="text-xl font-bold">{formatCurrency(results.startOwnerCost)}</p></div>
                  <div className="text-center"><p className="text-xs opacity-70 mb-1">Monthly Rent</p><p className="text-xl font-bold">{formatCurrency(num.monthlyRent)}</p></div>
                  <div className="text-center"><p className="text-xs opacity-70 mb-1">Buy Net Worth</p><p className="text-xl font-bold">{formatCurrency(final.buyNetWorth)}</p></div>
                  <div className="text-center"><p className="text-xs opacity-70 mb-1">Invest Net Worth</p><p className="text-xl font-bold">{formatCurrency(final.investNetWorth)}</p></div>
                </div>
              </div>

              {/* Break-even return — the number that makes this calculator different */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                <span className="text-2xl">🎯</span>
                <div>
                  {breakEven.status === 'ok' && (
                    <>
                      <p className="font-bold text-amber-800">Break-even investment return: {breakEven.rate.toFixed(1)}% per year</p>
                      <p className="text-sm text-amber-700">
                        Over {years} years, your portfolio needs to earn more than {breakEven.rate.toFixed(1)}% a year (before tax on gains) to beat buying.
                        You assumed {num.investmentReturn}%, so {num.investmentReturn > breakEven.rate ? 'investing comes out ahead' : 'buying comes out ahead'}.
                        {' '}For reference, a mix of stocks and bonds has historically averaged somewhere around 5–8% a year, but there are no guarantees and individual decades vary widely.
                      </p>
                    </>
                  )}
                  {breakEven.status === 'always-invest' && (
                    <>
                      <p className="font-bold text-amber-800">Investing wins even at a 0% return</p>
                      <p className="text-sm text-amber-700">With these numbers, owning costs so much more than renting that renting comes out ahead over {years} years whatever the market does.</p>
                    </>
                  )}
                  {breakEven.status === 'always-buy' && (
                    <>
                      <p className="font-bold text-amber-800">Buying wins even at a 25% return</p>
                      <p className="text-sm text-amber-700">With these numbers, buying comes out ahead over {years} years under any realistic investment return.</p>
                    </>
                  )}
                </div>
              </div>

              <div className="calc-card">
                <div className="flex gap-1 mb-5 bg-slate-100 p-1 rounded-xl overflow-x-auto">
                  {['summary', 'net worth', 'what if', 'year by year'].map(tab => (
                    <button key={tab} onClick={() => setActiveTab(tab)}
                      className={`flex-1 py-2 px-2 text-xs font-medium rounded-lg capitalize whitespace-nowrap transition-all ${activeTab === tab ? 'bg-white shadow-sm text-brand-700' : 'text-slate-500 hover:text-slate-700'}`}>
                      {tab}
                    </button>
                  ))}
                </div>

                {activeTab === 'summary' && (
                  <div className="animate-fade-in">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                        <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-3">🏠 Buying</p>
                        <BreakdownRow label="Cash needed up front" value={formatCurrency(results.cashInvestedUpfront)} />
                        <BreakdownRow label="Mortgage P&I" value={formatCurrency(results.monthlyPI)} />
                        <BreakdownRow label="Tax, insurance, upkeep" value={formatCurrency(results.startOwnerCost - results.monthlyPI)} />
                        <BreakdownRow label="Total monthly (start)" value={formatCurrency(results.startOwnerCost)} bold />
                        <div className="border-t border-blue-200 mt-3 pt-3">
                          <BreakdownRow label={`Home value (yr ${years})`} value={formatCurrency(final.homeValue)} />
                          <BreakdownRow label="Mortgage owed" value={`-${formatCurrency(final.mortgageBalance)}`} />
                          <BreakdownRow label="Selling costs" value={`-${formatCurrency(final.homeValue * num.sellingCostRate / 100)}`} />
                          {final.buyerPortfolio > 0 && <BreakdownRow label="Savings invested (rent cost more)" value={formatCurrency(final.buyerPortfolio)} />}
                          <BreakdownRow label="Net worth" value={formatCurrency(final.buyNetWorth)} highlight bold />
                        </div>
                      </div>
                      <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
                        <p className="text-xs font-bold text-purple-600 uppercase tracking-wider mb-3">📈 Renting &amp; Investing</p>
                        <BreakdownRow label="Invested on day one" value={formatCurrency(results.cashInvestedUpfront)} />
                        <BreakdownRow label="Monthly rent (start)" value={formatCurrency(num.monthlyRent)} />
                        <BreakdownRow label="Monthly invested (start)" value={formatCurrency(Math.max(0, results.startOwnerCost - num.monthlyRent))} />
                        <BreakdownRow label="Return assumed" value={`${num.investmentReturn}% / yr`} bold />
                        <div className="border-t border-purple-200 mt-3 pt-3">
                          <BreakdownRow label="Total contributed" value={formatCurrency(final.investContributions)} />
                          <BreakdownRow label={`Portfolio (yr ${years})`} value={formatCurrency(final.investPortfolioGross)} />
                          <BreakdownRow label="Tax on gains" value={`-${formatCurrency(final.investPortfolioGross - final.investNetWorth)}`} />
                          <BreakdownRow label="Net worth" value={formatCurrency(final.investNetWorth)} highlight bold />
                        </div>
                      </div>
                    </div>
                    <div className="p-4 bg-slate-50 rounded-xl text-xs text-slate-500 leading-relaxed">
                      <strong className="text-slate-700">How this is calculated:</strong> Both paths start with the same cash. The renter invests the down payment and closing costs on day one, then invests the monthly difference whenever owning costs more than rent (if rent is higher, the renter draws the gap from the portfolio and the buyer invests it instead). Property tax, insurance and maintenance rise with home value; rent rises {num.rentIncreaseRate}% a year. Investment gains are taxed at {num.capGainsRate}% when sold. Home sale gains are not taxed, which assumes the sale qualifies for the U.S. primary-residence exclusion. Net worth is measured after selling the home or liquidating the portfolio.
                    </div>
                  </div>
                )}

                {activeTab === 'net worth' && (
                  <div className="animate-fade-in">
                    <h3 className="text-sm font-semibold text-slate-700 mb-4">Net Worth Over Time: Buy vs. Rent &amp; Invest</h3>
                    <ResponsiveContainer width="100%" height={260}>
                      <LineChart data={results.yearlyData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="year" tick={{ fontSize: 11 }} tickFormatter={v => `Yr ${v}`} />
                        <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                        <Tooltip formatter={(val) => formatCurrency(val)} labelFormatter={l => `Year ${l}`} />
                        <Legend />
                        <Line type="monotone" dataKey="buyNetWorth" stroke="#0284c7" strokeWidth={2.5} dot={false} name="Buy" />
                        <Line type="monotone" dataKey="investNetWorth" stroke="#7c3aed" strokeWidth={2.5} dot={false} name="Rent & Invest" strokeDasharray="5 5" />
                      </LineChart>
                    </ResponsiveContainer>
                    <p className="text-xs text-slate-400 mt-2">
                      {results.crossoverYear
                        ? `The lead changes hands around year ${results.crossoverYear}. How long you stay matters as much as the rates you assume.`
                        : `${investWins ? 'Renting and investing' : 'Buying'} stays ahead for the whole period with these assumptions.`}
                    </p>
                  </div>
                )}

                {activeTab === 'what if' && grid && (
                  <div className="animate-fade-in">
                    <h3 className="text-sm font-semibold text-slate-700 mb-1">What if your investments earn more or less?</h3>
                    <p className="text-xs text-slate-500 mb-4">Each cell is how much further ahead renting and investing finishes (purple) or buying finishes (blue), using all your other inputs.</p>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200">
                            <th className="text-left px-3 py-2 font-semibold text-slate-600">Stay</th>
                            {grid[0].cells.map(c => <th key={c.rate} className="text-right px-3 py-2 font-semibold text-slate-600">{c.rate}% return</th>)}
                          </tr>
                        </thead>
                        <tbody>
                          {grid.map(row => (
                            <tr key={row.years} className={`border-b border-slate-100 ${row.years === years ? 'bg-brand-50' : ''}`}>
                              <td className="px-3 py-2 font-medium text-slate-700">{row.years} yrs</td>
                              {row.cells.map(c => (
                                <td key={c.rate} className={`px-3 py-2 text-right font-semibold ${c.advantage > 0 ? 'text-purple-700' : 'text-blue-700'}`}>
                                  {c.advantage > 0 ? '📈 ' : '🏠 '}{formatCurrency(Math.abs(c.advantage))}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p className="text-xs text-slate-400 mt-3">Read across to see how much the answer depends on market returns, and down to see how it changes with how long you stay.</p>
                  </div>
                )}

                {activeTab === 'year by year' && (
                  <div className="animate-fade-in overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                          <th className="text-left px-3 py-2 font-semibold text-slate-600">Year</th>
                          <th className="text-right px-3 py-2 font-semibold text-blue-600">Buy</th>
                          <th className="text-right px-3 py-2 font-semibold text-purple-600">Rent &amp; Invest</th>
                          <th className="text-right px-3 py-2 font-semibold text-slate-600">Home Value</th>
                          <th className="text-right px-3 py-2 font-semibold text-slate-600">Own / Rent (mo.)</th>
                          <th className="text-right px-3 py-2 font-semibold text-slate-600">Ahead</th>
                        </tr>
                      </thead>
                      <tbody>
                        {results.yearlyData.map(row => (
                          <tr key={row.year} className={`border-b border-slate-100 hover:bg-slate-50 ${row.year === years ? 'bg-brand-50' : ''}`}>
                            <td className="px-3 py-2 font-medium text-slate-700">Year {row.year}</td>
                            <td className="px-3 py-2 text-right text-blue-700 font-semibold">{formatCurrency(row.buyNetWorth)}</td>
                            <td className="px-3 py-2 text-right text-purple-700 font-semibold">{formatCurrency(row.investNetWorth)}</td>
                            <td className="px-3 py-2 text-right text-slate-600">{formatCurrency(row.homeValue)}</td>
                            <td className="px-3 py-2 text-right text-slate-600">{formatCurrency(row.monthlyOwnerCost)} / {formatCurrency(row.monthlyRent)}</td>
                            <td className="px-3 py-2 text-right font-bold">{row.advantage > 0 ? '📈 Invest' : '🏠 Buy'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="calc-card bg-slate-50">
                <h3 className="font-display font-bold text-slate-900 mb-3">💡 What This Really Means</h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-3">
                  Buying is partly a forced savings plan and partly a leveraged bet on one local property. Renting and investing is a bet on markets, and it only works if you actually invest the difference every month, through good years and bad.
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {investWins
                    ? `With these numbers, renting and investing the difference finishes ${formatCurrency(gap)} ahead after ${years} years. The break-even return is ${breakEven.status === 'ok' ? breakEven.rate.toFixed(1) + '%' : 'outside the normal range'}, so the result is only as safe as your return assumption. Check the "what if" tab to see how it holds up if markets do worse than expected.`
                    : `With these numbers, buying finishes ${formatCurrency(gap)} ahead after ${years} years. That result comes mainly from home appreciation and paying down the mortgage. Check the "what if" tab to see how it changes if you move sooner or investments do better than expected.`}
                </p>
              </div>

              <div className="flex justify-center"><AdSlot type="inline" /></div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
