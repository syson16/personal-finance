import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

(() => {
	'use strict'

	const form = document.getElementById('ergodicity-form');
	const winProbabilityInput = document.getElementById('ergodicity-win-probability');
	const winReturnInput = document.getElementById('ergodicity-win-return');
	const lossReturnInput = document.getElementById('ergodicity-loss-return');
	const betSizeInput = document.getElementById('ergodicity-bet-size');
	const roundsInput = document.getElementById('ergodicity-rounds');
	const investorsInput = document.getElementById('ergodicity-investors');
	const rerunButton = document.getElementById('ergodicity-rerun');
	const resetButton = document.getElementById('ergodicity-reset');
	const evEl = document.getElementById('ergodicity-ev');
	const averageFinalEl = document.getElementById('ergodicity-average-final');
	const medianFinalEl = document.getElementById('ergodicity-median-final');
	const belowStartEl = document.getElementById('ergodicity-below-start');
	const noteEl = document.getElementById('ergodicity-note');
	const detailEl = document.getElementById('ergodicity-detail');
	const chartCanvas = document.getElementById('ergodicityChart');

	if (!form || !winProbabilityInput || !winReturnInput || !lossReturnInput || !betSizeInput || !roundsInput || !investorsInput || !chartCanvas) {
		return;
	}

	const defaults = {
		winProbability: 55,
		winReturn: 50,
		lossReturn: -40,
		betSize: 50,
		rounds: 80,
		investors: 1000
	};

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
		type: 'line',
		data: {
			labels: [],
			datasets: [
				{
					label: 'Ensemble average',
					data: [],
					borderColor: '#0d6efd',
					backgroundColor: 'transparent',
					borderWidth: 4,
					pointRadius: 0
				},
				{
					label: 'Median investor',
					data: [],
					borderColor: '#198754',
					backgroundColor: 'transparent',
					borderDash: [6, 5],
					borderWidth: 3,
					pointRadius: 0
				},
				{
					label: 'One lived path',
					data: [],
					borderColor: '#ffc107',
					backgroundColor: 'transparent',
					borderWidth: 3,
					pointRadius: 0
				}
			]
		},
		options: {
			interaction: {
				mode: 'index',
				intersect: false
			},
			plugins: {
				tooltip: {
					callbacks: {
						label: function(context) {
							return `${context.dataset.label}: ${currencyFormatter.format(context.parsed.y)}`;
						}
					}
				}
			},
			scales: {
				x: {
					title: {
						display: true,
						text: 'Rounds'
					}
				},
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

	function readInputs() {
		return {
			winProbability: clamp((Number(winProbabilityInput.value) || defaults.winProbability) / 100, 0.01, 0.99),
			winReturn: Math.max((Number(winReturnInput.value) || defaults.winReturn) / 100, 0.01),
			lossReturn: clamp((Number(lossReturnInput.value) || defaults.lossReturn) / 100, -0.99, -0.01),
			betSize: clamp((Number(betSizeInput.value) || defaults.betSize) / 100, 0.01, 1),
			rounds: clamp(Math.round(Number(roundsInput.value) || defaults.rounds), 5, 300),
			investors: clamp(Math.round(Number(investorsInput.value) || defaults.investors), 100, 5000)
		};
	}

	function median(values) {
		const sorted = values.slice().sort((a, b) => a - b);
		const middle = Math.floor(sorted.length / 2);

		if (sorted.length % 2 === 0) {
			return (sorted[middle - 1] + sorted[middle]) / 2;
		}

		return sorted[middle];
	}

	function average(values) {
		return values.reduce((sum, value) => sum + value, 0) / values.length;
	}

	function simulate() {
		const inputs = readInputs();
		const labels = [0];
		const balances = Array(inputs.investors).fill(10000);
		const averagePath = [10000];
		const medianPath = [10000];
		const livedPath = [10000];
		const winMultiplier = 1 + (inputs.winReturn * inputs.betSize);
		const lossMultiplier = 1 + (inputs.lossReturn * inputs.betSize);

		for (let round = 1; round <= inputs.rounds; round += 1) {
			for (let investor = 0; investor < balances.length; investor += 1) {
				const won = Math.random() < inputs.winProbability;
				balances[investor] *= won ? winMultiplier : lossMultiplier;
			}

			labels.push(round);
			averagePath.push(average(balances));
			medianPath.push(median(balances));
			livedPath.push(balances[0]);
		}

		return {
			inputs,
			labels,
			averagePath,
			medianPath,
			livedPath,
			finalBalances: balances,
			expectedReturnPerRound: inputs.betSize * ((inputs.winProbability * inputs.winReturn) + ((1 - inputs.winProbability) * inputs.lossReturn))
		};
	}

	function setTone(element, value) {
		element.classList.toggle('text-success', value > 0);
		element.classList.toggle('text-danger', value < 0);
		element.classList.toggle('text-body', value === 0);
	}

	function update() {
		const result = simulate();
		const finalAverage = result.averagePath[result.averagePath.length - 1];
		const finalMedian = result.medianPath[result.medianPath.length - 1];
		const belowStartShare = result.finalBalances.filter((balance) => balance < 10000).length / result.finalBalances.length;
		const medianGap = finalAverage - finalMedian;

		evEl.textContent = percentFormatter.format(result.expectedReturnPerRound);
		setTone(evEl, result.expectedReturnPerRound);
		averageFinalEl.textContent = currencyFormatter.format(finalAverage);
		medianFinalEl.textContent = currencyFormatter.format(finalMedian);
		belowStartEl.textContent = percentFormatter.format(belowStartShare);
		setTone(averageFinalEl, finalAverage - 10000);
		setTone(medianFinalEl, finalMedian - 10000);
		setTone(belowStartEl, 0.5 - belowStartShare);

		if (medianGap > 10000 && finalAverage > finalMedian) {
			noteEl.textContent = 'The average is being pulled up by big winners.';
		} else if (finalMedian < 10000 && finalAverage > 10000) {
			noteEl.textContent = 'The average is positive, but the typical path is losing.';
		} else {
			noteEl.textContent = 'Here the average and typical path are telling a similar story.';
		}

		detailEl.textContent = `${percentFormatter.format(belowStartShare)} of investors finished below the starting $10,000. The average final wealth is ${currencyFormatter.format(finalAverage)}, while the median is ${currencyFormatter.format(finalMedian)}.`;

		chart.data.labels = result.labels;
		chart.data.datasets[0].data = result.averagePath;
		chart.data.datasets[1].data = result.medianPath;
		chart.data.datasets[2].data = result.livedPath;
		chart.update();
	}

	function resetInputs() {
		winProbabilityInput.value = defaults.winProbability;
		winReturnInput.value = defaults.winReturn;
		lossReturnInput.value = defaults.lossReturn;
		betSizeInput.value = defaults.betSize;
		roundsInput.value = defaults.rounds;
		investorsInput.value = defaults.investors;
		update();
	}

	form.addEventListener('submit', function(event) {
		event.preventDefault();
		update();
	});

	[winProbabilityInput, winReturnInput, lossReturnInput, betSizeInput, roundsInput, investorsInput].forEach((input) => {
		input.addEventListener('input', update);
	});

	if (rerunButton) {
		rerunButton.addEventListener('click', update);
	}
	if (resetButton) {
		resetButton.addEventListener('click', resetInputs);
	}

	update();
})()
