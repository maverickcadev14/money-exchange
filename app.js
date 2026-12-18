const FALLBACK_RATES = {
  usdBuying: 33.21,
  twdBuying: 1.02,
  megaUsdSpotSell: 31.74,
  superRichUpdatedAt: 'Last known rate',
  megaBankUpdatedAt: 'Last known rate',
  isFullyLive: false,
  branch: 'Headquarter Rajdamri 1'
};

const WITHDRAWAL_BLOCK_USD = 900;
const WITHDRAWAL_FEE_TWD = 100;
const USD_DENOMINATION = 100;
const MEGA_TRANSFER_FEE_USD = 9.46;
const DIME_LOW_FEE_USD = 9;
const DIME_HIGH_FEE_USD = 16;
const DIME_FEE_THRESHOLD_USD = 4000;
const DIME_ADDITIONAL_FEE_USD = 15;
const DIME_FCD_RECEIVING_FEE_THB = 500;

const state = {
  rates: { ...FALLBACK_RATES },
  isLive: false,
  isFullyLive: false
};

const elements = {
  amount: document.querySelector('#amountInput'),
  dimeRate: document.querySelector('#dimeRateInput'),
  directThb: document.querySelector('#directThbResult'),
  usdReceived: document.querySelector('#usdReceived'),
  withdrawalFee: document.querySelector('#withdrawalFee'),
  twoStepThb: document.querySelector('#twoStepThbResult'),
  dimeUsdReceived: document.querySelector('#dimeUsdReceived'),
  megaTransferFee: document.querySelector('#megaTransferFee'),
  dimeTransactionFee: document.querySelector('#dimeTransactionFee'),
  dimeTransactionFormula: document.querySelector('#dimeTransactionFormula'),
  dimeFcdFee: document.querySelector('#dimeFcdFee'),
  dimeUsdFeesTotal: document.querySelector('#dimeUsdFeesTotal'),
  dimeThb: document.querySelector('#dimeThbResult'),
  summaryBestReturn: document.querySelector('#summaryBestReturn'),
  summaryMessage: document.querySelector('#allRoutesSummaryMessage'),
  summaryDirectDiff: document.querySelector('#summaryDirectDiff'),
  summaryDirectPercent: document.querySelector('#summaryDirectPercent'),
  summaryAtmDiff: document.querySelector('#summaryAtmDiff'),
  summaryAtmPercent: document.querySelector('#summaryAtmPercent'),
  summaryDimeDiff: document.querySelector('#summaryDimeDiff'),
  summaryDimePercent: document.querySelector('#summaryDimePercent'),
  bestSuggestionTitle: document.querySelector('#bestSuggestionTitle'),
  bestSuggestionMessage: document.querySelector('#bestSuggestionMessage'),
  bestSuggestionNote: document.querySelector('#bestSuggestionNote'),
  bestSuggestionThb: document.querySelector('#bestSuggestionThb'),
  bestSuggestionDifference: document.querySelector('#bestSuggestionDifference'),
  directFormula: document.querySelector('#directFormula'),
  twoStepFormula: document.querySelector('#twoStepFormula'),
  dimeFormula: document.querySelector('#dimeFormula'),
  updatedLine: document.querySelector('#updatedLine'),
  megaUsdRate: document.querySelector('#megaUsdRate'),
  usdRate: document.querySelector('#usdRate'),
  twdRate: document.querySelector('#twdRate'),
  dimeUsdRate: document.querySelector('#dimeUsdRate'),
  refresh: document.querySelector('#refreshButton'),
  refreshLabel: document.querySelector('#refreshButtonLabel'),
  liveBadge: document.querySelector('#liveBadge')
};

function formatNumber(value, maximumFractionDigits = 2) {
  const digits = Math.max(maximumFractionDigits, 2);
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  }).format(value);
}

function calculate(amount, dimeRate) {
  const directThb = amount * state.rates.twdBuying;
  const usdReceived = Math.floor((amount / state.rates.megaUsdSpotSell) / USD_DENOMINATION) * USD_DENOMINATION;
  const withdrawalFee = usdReceived > 0
    ? Math.ceil(usdReceived / WITHDRAWAL_BLOCK_USD) * WITHDRAWAL_FEE_TWD
    : 0;
  const grossUsdThb = usdReceived * state.rates.usdBuying;
  const feeThb = withdrawalFee * state.rates.twdBuying;
  const twoStepThb = Math.max(0, grossUsdThb - feeThb);
  const thbDifference = twoStepThb - directThb;
  const percentageDifference = directThb > 0 ? (thbDifference / directThb) * 100 : 0;

  const megaTransferFee = usdReceived > 0 ? MEGA_TRANSFER_FEE_USD : 0;
  const dimeBaseFee = usdReceived > 0
    ? (usdReceived < DIME_FEE_THRESHOLD_USD ? DIME_LOW_FEE_USD : DIME_HIGH_FEE_USD)
    : 0;
  const dimeAdditionalFee = usdReceived > 0 ? DIME_ADDITIONAL_FEE_USD : 0;
  const dimeTransactionFee = dimeBaseFee + dimeAdditionalFee;
  const dimeUsdFeesTotal = megaTransferFee + dimeTransactionFee;
  const dimeFcdFee = usdReceived > 0 ? DIME_FCD_RECEIVING_FEE_THB : 0;
  const dimeNetUsd = Math.max(0, usdReceived - dimeUsdFeesTotal);
  const dimeThb = dimeRate > 0 ? Math.max(0, (dimeNetUsd * dimeRate) - dimeFcdFee) : 0;
  const dimeThbDifference = dimeThb - twoStepThb;
  const dimePercentageDifference = twoStepThb > 0 ? (dimeThbDifference / twoStepThb) * 100 : 0;

  return {
    directThb,
    usdReceived,
    withdrawalFee,
    grossUsdThb,
    feeThb,
    twoStepThb,
    thbDifference,
    percentageDifference,
    megaTransferFee,
    dimeBaseFee,
    dimeAdditionalFee,
    dimeTransactionFee,
    dimeUsdFeesTotal,
    dimeFcdFee,
    dimeNetUsd,
    dimeThb,
    dimeThbDifference,
    dimePercentageDifference
  };
}

function render() {
  const amount = Math.max(0, Number(elements.amount.value) || 0);
  const dimeRate = Math.max(0, Number(elements.dimeRate.value) || 0);
  const result = calculate(amount, dimeRate);

  elements.directThb.textContent = formatNumber(result.directThb);
  elements.usdReceived.textContent = formatNumber(result.usdReceived, 0);
  elements.withdrawalFee.textContent = formatNumber(result.withdrawalFee, 0);
  elements.twoStepThb.textContent = formatNumber(result.twoStepThb);
  elements.dimeUsdReceived.textContent = formatNumber(result.usdReceived, 0);
  elements.megaTransferFee.textContent = formatNumber(result.megaTransferFee, 2);
  elements.dimeTransactionFee.textContent = formatNumber(result.dimeTransactionFee, 2);
  elements.dimeTransactionFormula.textContent = result.usdReceived > 0
    ? `${formatNumber(result.dimeBaseFee, 0)} + ${formatNumber(result.dimeAdditionalFee, 0)} USD`
    : 'No transfer';
  elements.dimeFcdFee.textContent = formatNumber(result.dimeFcdFee, 0);
  elements.dimeUsdFeesTotal.textContent = formatNumber(result.dimeUsdFeesTotal, 2);
  elements.dimeThb.textContent = dimeRate > 0 ? formatNumber(result.dimeThb) : '—';

  if (amount <= 0) {
    elements.bestSuggestionTitle.textContent = 'Enter a TWD amount';
    elements.bestSuggestionMessage.textContent = 'We’ll compare the available routes and suggest the one that returns the most THB.';
    elements.bestSuggestionNote.textContent = dimeRate > 0
      ? 'All three routes are ready to compare.'
      : 'Enter a Dime! rate to include option 3.';
    elements.bestSuggestionThb.textContent = '—';
    elements.bestSuggestionDifference.textContent = 'Waiting for amount';
  } else {
    const routes = [
      { option: 'Option 1', name: 'Direct SuperRich TWD exchange', value: result.directThb },
      { option: 'Option 2', name: 'Mega Bank ATM USD Cash Withdrawal', value: result.twoStepThb }
    ];

    if (dimeRate > 0) {
      routes.push({ option: 'Option 3', name: 'Dime! USD transfer route', value: result.dimeThb });
    }

    routes.sort((a, b) => b.value - a.value);
    const bestRoute = routes[0];
    const secondRoute = routes[1];
    const tiedRoutes = routes.filter((route) => Math.abs(route.value - bestRoute.value) < 0.005);
    const advantage = Math.max(0, bestRoute.value - secondRoute.value);
    const advantagePercentage = secondRoute.value > 0 ? (advantage / secondRoute.value) * 100 : 0;

    if (tiedRoutes.length > 1) {
      elements.bestSuggestionTitle.textContent = 'Top routes are tied';
      elements.bestSuggestionMessage.textContent = `${tiedRoutes.map((route) => route.option).join(' and ')} currently return the same THB.`;
      elements.bestSuggestionDifference.textContent = 'Same estimated return';
    } else {
      elements.bestSuggestionTitle.textContent = bestRoute.name;
      elements.bestSuggestionMessage.textContent = `${bestRoute.option} currently gives you the highest estimated THB return.`;
      elements.bestSuggestionDifference.textContent = advantage > 0
        ? `+${formatNumber(advantage)} THB · ${formatNumber(advantagePercentage, 2)}% vs ${secondRoute.option}`
        : 'Best available result';
    }

    elements.bestSuggestionNote.textContent = dimeRate > 0
      ? 'Compared across all three routes, including the entered Dime! rate.'
      : 'Compared with options 1 and 2. Enter a Dime! rate to include option 3.';
    elements.bestSuggestionThb.textContent = formatNumber(bestRoute.value);
  }

  const summaryRoutes = [
    { diff: elements.summaryDirectDiff, percent: elements.summaryDirectPercent, value: result.directThb },
    { diff: elements.summaryAtmDiff, percent: elements.summaryAtmPercent, value: result.twoStepThb },
    { diff: elements.summaryDimeDiff, percent: elements.summaryDimePercent, value: dimeRate > 0 ? result.dimeThb : null }
  ];
  const availableSummaryRoutes = summaryRoutes.filter((route) => route.value !== null);
  const summaryBest = availableSummaryRoutes.length ? Math.max(...availableSummaryRoutes.map((route) => route.value)) : 0;
  elements.summaryBestReturn.textContent = amount > 0 ? formatNumber(summaryBest) : '—';
  elements.summaryMessage.textContent = amount > 0
    ? `Differences are measured against the highest available THB return (${formatNumber(summaryBest)} THB).`
    : 'Enter an amount to compare all three choices.';
  summaryRoutes.forEach((route) => {
    if (amount <= 0 || route.value === null) {
      route.diff.textContent = '—';
      route.percent.textContent = route.value === null ? 'Enter Dime! rate' : '—';
      route.diff.classList.remove('positive', 'negative');
      route.percent.classList.remove('positive', 'negative');
      return;
    }
    const difference = route.value - summaryBest;
    const percentage = summaryBest > 0 ? (difference / summaryBest) * 100 : 0;
    const sign = difference > 0 ? '+' : difference < 0 ? '−' : '';
    route.diff.textContent = `${sign}${formatNumber(Math.abs(difference))}`;
    route.percent.textContent = `${sign}${formatNumber(Math.abs(percentage), 2)}%`;
    route.diff.classList.toggle('positive', difference > 0);
    route.diff.classList.toggle('negative', difference < 0);
    route.percent.classList.toggle('positive', difference > 0);
    route.percent.classList.toggle('negative', difference < 0);
  });

  elements.directFormula.textContent = `${formatNumber(amount)} TWD × ${state.rates.twdBuying.toFixed(3)} = ${formatNumber(result.directThb)} THB`;
  elements.twoStepFormula.textContent = `(${formatNumber(result.usdReceived, 0)} USD × ${state.rates.usdBuying.toFixed(2)}) − (${formatNumber(result.withdrawalFee, 0)} TWD × ${state.rates.twdBuying.toFixed(3)}) = ${formatNumber(result.twoStepThb)} THB`;
  elements.dimeFormula.textContent = dimeRate > 0
    ? `(${formatNumber(result.usdReceived, 0)} − ${formatNumber(result.dimeUsdFeesTotal, 2)}) USD × ${dimeRate.toFixed(2)} − ${formatNumber(result.dimeFcdFee, 0)} THB = ${formatNumber(result.dimeThb)} THB`
    : 'Enter a Dime! rate to calculate the final THB.';
  elements.megaUsdRate.textContent = state.rates.megaUsdSpotSell.toFixed(4);
  elements.usdRate.textContent = state.rates.usdBuying.toFixed(2);
  elements.twdRate.textContent = state.rates.twdBuying.toFixed(3);
  elements.dimeUsdRate.textContent = dimeRate > 0 ? dimeRate.toFixed(2) : '—';

  elements.liveBadge.classList.toggle('offline', !state.isFullyLive);
  elements.liveBadge.lastChild.textContent = state.isFullyLive
    ? ' Live market data'
    : state.isLive ? ' Partial live data' : ' Last known rates';
  const status = state.isFullyLive ? 'Live rates' : state.isLive ? 'Partially live rates' : 'Last known rates';
  elements.updatedLine.textContent = `${status} · Mega Bank ${state.rates.megaBankUpdatedAt} · SuperRich ${state.rates.superRichUpdatedAt}`;
}

async function loadRates() {
  elements.refresh.disabled = true;
  elements.refresh.classList.add('loading');
  elements.refresh.setAttribute('aria-busy', 'true');
  elements.refreshLabel.textContent = 'Refreshing';
  elements.updatedLine.textContent = 'Refreshing Mega Bank and SuperRich rates…';

  if (window.location.protocol === 'file:') {
    state.isLive = false;
    state.isFullyLive = false;
    elements.refresh.disabled = false;
    elements.refresh.classList.remove('loading');
    elements.refresh.removeAttribute('aria-busy');
    elements.refreshLabel.textContent = 'Refresh';
    render();
    elements.updatedLine.textContent = 'Open the hosted website or local server to retrieve live rates';
    return;
  }

  try {
    const freshRequestUrl = `/api/rates?refresh=${Date.now()}`;
    const response = await fetch(freshRequestUrl, {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache'
      }
    });
    if (!response.ok) throw new Error('Rate request failed');
    state.rates = await response.json();
    state.isLive = true;
    state.isFullyLive = state.rates.isFullyLive !== false;
  } catch (error) {
    state.isLive = false;
    state.isFullyLive = false;
  } finally {
    elements.refresh.disabled = false;
    elements.refresh.classList.remove('loading');
    elements.refresh.removeAttribute('aria-busy');
    elements.refreshLabel.textContent = 'Refresh';
    render();
  }
}

elements.amount.addEventListener('input', render);
elements.dimeRate.addEventListener('input', render);
elements.refresh.addEventListener('click', loadRates);

render();
loadRates();

// Browsers can restore a previously opened page from their back-forward cache.
// Refresh again in that case so the displayed market rates are never stale.
window.addEventListener('pageshow', (event) => {
  if (event.persisted) loadRates();
});
