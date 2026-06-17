import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

(() => {
	'use strict'

	const chartCanvas = document.getElementById('anchoringBiasChart');
	const purchaseInput = document.getElementById('anchoring-purchase');
	const currentInput = document.getElementById('anchoring-current');
	const fairInput = document.getElementById('anchoring-fair');
	const sharesInput = document.getElementById('anchoring-shares');
	const unrealizedEl = document.getElementById('anchoring-unrealized');
	const upsideEl = document.getElementById('anchoring-upside');
	const toAnchorEl = document.getElementById('anchoring-to-anchor');
	const noteEl = document.getElementById('anchoring-note');
	const detailEl = document.getElementById('anchoring-detail');
	const badgeEl = document.getElementById('anchoring-badge');

	if (!chartCanvas || !purchaseInput || !currentInput || !fairInput || !sharesInput) {
		return;
	}

	const currencyFormatter = new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD',
		maximumFractionDigits: 0
	});

	const percentFormatter = new Intl.NumberFormat('en-US', {
		style: 'percent',
		minimumFractionDigits: 1,
		maximumFractionDigits: 1
	});

	const chart = new Chart(chartCanvas, {
		type: 'bar',
		data: {
			labels: ['Purchase anchor', 'Current price', 'Fair value estimate'],
			datasets: [{
				label: 'Price',
				data: [100, 72, 84],
				backgroundColor: ['#6c757d', '#0d6efd', '#198754']
			}]
		},
		options: {
			plugins: {
				legend: {
					display: false
				},
				tooltip: {
					callbacks: {
						label: function(context) {
							return currencyFormatter.format(context.parsed.y);
						}
					}
				}
			},
			scales: {
				y: {
					beginAtZero: true,
					ticks: {
						callback: function(value) {
							return currencyFormatter.format(value);
						}
					}
				}
			}
		}
	});

	function readPositive(input, fallback) {
		return Math.max(Number(input.value) || fallback, 1);
	}

	function setValueTone(element, value) {
		element.classList.toggle('text-success', value > 0);
		element.classList.toggle('text-danger', value < 0);
		element.classList.toggle('text-body', value === 0);
	}

	function updateBadge(upsideToFairValue) {
		if (!badgeEl) {
			return;
		}

		badgeEl.classList.remove('text-bg-success', 'text-bg-danger', 'text-bg-secondary');

		if (upsideToFairValue > 0) {
			badgeEl.textContent = 'Would consider buying today';
			badgeEl.classList.add('text-bg-success');
		} else if (upsideToFairValue < 0) {
			badgeEl.textContent = 'Would avoid today';
			badgeEl.classList.add('text-bg-danger');
		} else {
			badgeEl.textContent = 'Fairly priced today';
			badgeEl.classList.add('text-bg-secondary');
		}
	}

	function updateAnchoringBias() {
		const purchase = readPositive(purchaseInput, 100);
		const current = readPositive(currentInput, 72);
		const fair = readPositive(fairInput, 84);
		const shares = readPositive(sharesInput, 100);
		const unrealized = (current - purchase) * shares;
		const upsideToFairValue = (fair - current) / current;
		const upsideToAnchor = (purchase - current) / current;
		const anchorGap = purchase - fair;

		unrealizedEl.textContent = currencyFormatter.format(unrealized);
		setValueTone(unrealizedEl, unrealized);

		upsideEl.textContent = percentFormatter.format(upsideToFairValue);
		setValueTone(upsideEl, upsideToFairValue);

		toAnchorEl.textContent = percentFormatter.format(upsideToAnchor);
		setValueTone(toAnchorEl, upsideToAnchor);

		if (anchorGap > 0) {
			noteEl.textContent = `Waiting for ${currencyFormatter.format(purchase)} means waiting ${currencyFormatter.format(anchorGap)} above your fair value estimate.`;
		} else if (anchorGap < 0) {
			noteEl.textContent = `Your fair value estimate is above the purchase anchor, so the old price is not the target anymore.`;
		} else {
			noteEl.textContent = `Your purchase anchor and fair value estimate match, but they answer different questions.`;
		}

		detailEl.textContent = `At ${currencyFormatter.format(current)}, the forward-looking estimate implies ${percentFormatter.format(upsideToFairValue)} from today. The past purchase price only explains the unrealized result.`;
		updateBadge(upsideToFairValue);

		chart.data.datasets[0].data = [purchase, current, fair];
		chart.update();
	}

	[purchaseInput, currentInput, fairInput, sharesInput].forEach((input) => {
		input.addEventListener('input', updateAnchoringBias);
	});

	updateAnchoringBias();
})()
