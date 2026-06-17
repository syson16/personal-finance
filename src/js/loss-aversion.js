import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

(() => {
	'use strict'

	const chartCanvas = document.getElementById('lossAversionChart');
	const gainRange = document.getElementById('loss-aversion-gain');
	const gainInput = document.getElementById('loss-aversion-gain-input');
	const lossRange = document.getElementById('loss-aversion-loss');
	const lossInput = document.getElementById('loss-aversion-loss-input');
	const painRange = document.getElementById('loss-aversion-pain');
	const painInput = document.getElementById('loss-aversion-pain-input');
	const resetButton = document.getElementById('loss-aversion-reset');
	const expectedValueEl = document.getElementById('loss-aversion-expected-value');
	const emotionalValueEl = document.getElementById('loss-aversion-emotional-value');
	const ratioEl = document.getElementById('loss-aversion-ratio');
	const noteEl = document.getElementById('loss-aversion-note');
	const detailEl = document.getElementById('loss-aversion-detail');
	const badgeEl = document.getElementById('loss-aversion-choice-badge');

	if (!chartCanvas || !gainRange || !gainInput || !lossRange || !lossInput || !painRange || !painInput) {
		return;
	}

	const defaults = {
		gain: 200,
		loss: 100,
		pain: 2
	};

	const currencyFormatter = new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD',
		maximumFractionDigits: 0
	});

	const decimalFormatter = new Intl.NumberFormat('en-US', {
		minimumFractionDigits: 1,
		maximumFractionDigits: 1
	});

	const chart = new Chart(chartCanvas, {
		type: 'bar',
		data: {
			labels: ['Expected value', 'Emotional value'],
			datasets: [{
				data: [0, 0],
				backgroundColor: ['#0d6efd', '#ffc107']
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
					ticks: {
						callback: function(value) {
							return currencyFormatter.format(value);
						}
					}
				}
			}
		}
	});

	function clamp(value, min, max) {
		return Math.min(Math.max(value, min), max);
	}

	function readControl(input, fallback) {
		return Number(input.value) || fallback;
	}

	function syncPair(source, target, min, max) {
		const value = clamp(readControl(source, Number(target.value)), min, max);
		source.value = value;
		target.value = value;
	}

	function setBadge(emotionalValue) {
		if (!badgeEl) {
			return;
		}

		badgeEl.classList.remove('text-bg-success', 'text-bg-warning', 'text-bg-danger', 'text-bg-secondary');

		if (emotionalValue > 25) {
			badgeEl.textContent = 'Feels worth it';
			badgeEl.classList.add('text-bg-success');
		} else if (emotionalValue < -25) {
			badgeEl.textContent = 'Feels painful';
			badgeEl.classList.add('text-bg-danger');
		} else {
			badgeEl.textContent = 'Feels borderline';
			badgeEl.classList.add('text-bg-warning');
		}
	}

	function updateLossAversion() {
		const gain = readControl(gainRange, defaults.gain);
		const loss = readControl(lossRange, defaults.loss);
		const pain = readControl(painRange, defaults.pain);
		const expectedValue = (gain - loss) / 2;
		const emotionalValue = (gain - (loss * pain)) / 2;
		const requiredGain = loss * pain;
		const impliedRatio = gain / loss;

		expectedValueEl.textContent = currencyFormatter.format(expectedValue);
		expectedValueEl.classList.toggle('text-success', expectedValue > 0);
		expectedValueEl.classList.toggle('text-danger', expectedValue < 0);
		expectedValueEl.classList.toggle('text-body', expectedValue === 0);

		emotionalValueEl.textContent = currencyFormatter.format(emotionalValue);
		emotionalValueEl.classList.toggle('text-success', emotionalValue > 0);
		emotionalValueEl.classList.toggle('text-danger', emotionalValue < 0);
		emotionalValueEl.classList.toggle('text-body', emotionalValue === 0);

		ratioEl.textContent = `${decimalFormatter.format(impliedRatio)}x`;
		noteEl.textContent = `A ${currencyFormatter.format(loss)} loss is being treated like a ${currencyFormatter.format(requiredGain)} gain.`;
		detailEl.textContent = `With a ${decimalFormatter.format(pain)}x loss pain multiplier, this 50/50 bet needs ${currencyFormatter.format(requiredGain)} of upside before it feels emotionally neutral.`;

		chart.data.datasets[0].data = [expectedValue, emotionalValue];
		chart.data.datasets[0].backgroundColor = [
			expectedValue >= 0 ? '#0d6efd' : '#dc3545',
			emotionalValue >= 0 ? '#198754' : '#dc3545'
		];
		chart.update();

		setBadge(emotionalValue);
	}

	function bindSyncedControls(range, input, min, max) {
		range.addEventListener('input', function() {
			syncPair(range, input, min, max);
			updateLossAversion();
		});

		input.addEventListener('input', function() {
			syncPair(input, range, min, max);
			updateLossAversion();
		});
	}

	bindSyncedControls(gainRange, gainInput, 50, 500);
	bindSyncedControls(lossRange, lossInput, 10, 300);
	bindSyncedControls(painRange, painInput, 1, 5);

	if (resetButton) {
		resetButton.addEventListener('click', function() {
			gainRange.value = defaults.gain;
			gainInput.value = defaults.gain;
			lossRange.value = defaults.loss;
			lossInput.value = defaults.loss;
			painRange.value = defaults.pain;
			painInput.value = defaults.pain;
			updateLossAversion();
		});
	}

	updateLossAversion();
})()
