import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

(() => {
	'use strict'

	const chartCanvas = document.getElementById('prospectTheoryChart');
	const resetButton = document.getElementById('prospect-reset');
	const gainNote = document.getElementById('gain-choice-note');
	const lossNote = document.getElementById('loss-choice-note');

	if (!chartCanvas) {
		return;
	}

	const currencyFormatter = new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD',
		maximumFractionDigits: 0
	});

	const notes = {
		'gain-safe': 'The guaranteed profit feels cleaner, even though the gamble has the higher expected value.',
		'gain-risky': 'This choice follows expected value: the risky profit is worth $10 more on average.',
		'loss-safe': 'This choice follows expected value: the guaranteed loss is $50 less costly on average.',
		'loss-risky': 'The risky loss feels tempting because there is still a 20% chance to lose nothing, even though the expected value is worse.'
	};

	const bars = [
		{ label: 'Gain: 100% +$240', value: 240, choiceId: 'gain-safe' },
		{ label: 'Gain: 25% +$1,000', value: 250, choiceId: 'gain-risky' },
		{ label: 'Loss: 100% -$750', value: -750, choiceId: 'loss-safe' },
		{ label: 'Loss: 80% -$1,000', value: -800, choiceId: 'loss-risky' }
	];

	const prospectChart = new Chart(chartCanvas, {
		type: 'bar',
		data: {
			labels: bars.map((bar) => bar.label),
			datasets: [{
				label: 'Expected value',
				data: bars.map((bar) => bar.value),
				backgroundColor: []
			}]
		},
		options: {
			indexAxis: 'y',
			plugins: {
				legend: {
					display: false
				},
				tooltip: {
					callbacks: {
						label: function(context) {
							return `Expected value: ${currencyFormatter.format(context.parsed.x)}`;
						}
					}
				}
			},
			scales: {
				x: {
					ticks: {
						callback: function(value) {
							return currencyFormatter.format(value);
						}
					}
				}
			}
		}
	});

	function selectedValue(name) {
		const selected = document.querySelector(`input[name="${name}"]:checked`);
		return selected ? selected.value : '';
	}

	function updateOptionStates() {
		document.querySelectorAll('.prospect-option').forEach((option) => {
			const input = option.querySelector('input');
			const isChecked = input.checked;

			option.classList.toggle('prospect-option-selected', isChecked);
		});
	}

	function updateChart() {
		const selectedChoices = new Set([
			selectedValue('gain-choice'),
			selectedValue('loss-choice')
		]);

		prospectChart.data.datasets[0].backgroundColor = bars.map((bar) => {
			if (selectedChoices.has(bar.choiceId)) {
				return bar.value >= 0 ? '#198754' : '#dc3545';
			}

			return 'rgba(108, 117, 125, .35)';
		});
		prospectChart.update();

		if (gainNote) {
			gainNote.textContent = notes[selectedValue('gain-choice')];
		}
		if (lossNote) {
			lossNote.textContent = notes[selectedValue('loss-choice')];
		}

		updateOptionStates();
	}

	document.querySelectorAll('.prospect-choice').forEach((input) => {
		input.addEventListener('change', updateChart);
	});

	if (resetButton) {
		resetButton.addEventListener('click', function() {
			document.getElementById('gain-safe').checked = true;
			document.getElementById('loss-risky').checked = true;
			updateChart();
		});
	}

	updateChart();
})()
