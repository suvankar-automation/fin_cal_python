// financial-calculators/js/app.js

import { FinancialCalculator } from './calculators.js';

document.addEventListener('DOMContentLoaded', function () {
    let currentPage = 1;
    const rowsPerPage = 5;
    let allRows = [];

    // Switch between calculators
    document.getElementById('lumpsum-btn').addEventListener('click', function () {
        document.getElementById('calculator-content').style.display = 'flex';
        document.getElementById('results-column').classList.add('hidden');
        document.getElementById('lumpsum-calculator').classList.remove('hidden');
        document.getElementById('sip-calculator').classList.add('hidden');
        clearLumpsumInputs();
    });

    document.getElementById('sip-btn').addEventListener('click', function () {
        document.getElementById('calculator-content').style.display = 'flex';
        document.getElementById('results-column').classList.add('hidden');
        document.getElementById('sip-calculator').classList.remove('hidden');
        document.getElementById('lumpsum-calculator').classList.add('hidden');
        clearSipInputs();
    });

    // Lumpsum Calculate function
    document.getElementById('calculate').addEventListener('click', function () {
        const amount = FinancialCalculator.parseFormattedCurrency(document.getElementById('amount').value);
        const rate = parseFloat(document.getElementById('rate').value);
        const years = parseFloat(document.getElementById('years').value);
        const inflation = parseFloat(document.getElementById('inflation').value) || 0; // Default to 0 if NaN or empty

        // Validate inputs
        if (isNaN(amount) || amount <= 0) {
            alert('Lumpsum Amount must be a positive number (decimals allowed).');
            return;
        }
        if (isNaN(rate) || rate < 0) {
            alert('Expected Return Rate (%) must be 0 or greater.');
            return;
        }
        if (isNaN(years) || years <= 0) {
            alert('Number of Years must be a positive number.');
            return;
        }
        if (!isNaN(inflation) && inflation < 0) {
            alert('Inflation Rate (%) must be 0 or greater.');
            return;
        }

        // Calculate results using FinancialCalculator
        const { futureValue, presentValue } = FinancialCalculator.calculateLumpsum(amount, rate, years, inflation);

        // Display results
        document.getElementById('result-values').innerHTML = `
            <div><span class="font-medium">Future Value:</span> ${futureValue.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</div>
            <div><span class="font-medium">Total Invested Amount:</span> ${amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</div>
            <div><span class="font-medium">Present Value:</span> ${presentValue.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</div>
        `;

        // Show results section
        document.getElementById('results-column').classList.remove('hidden');
        document.getElementById('results').style.display = 'block';
        document.getElementById('yearly-breakdown').style.display = 'block';

        // Create chart
        const { labels, data } = FinancialCalculator.generateChartData(amount, rate, years);
        const ctx = document.getElementById('chart').getContext('2d');

        if (window.myChart) {
            window.myChart.destroy();
        }

        window.myChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Investment Growth',
                    data: data,
                    borderColor: 'rgb(59, 130, 246)',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                },
                layout: {
                    padding: {
                        top: 10,
                        bottom: 10,
                        left: 10,
                        right: 10
                    }
                }
            }
        });

        // Generate table data
        allRows = FinancialCalculator.generateYearlyBreakdown(amount, rate, years);

        // Display first page
        currentPage = 1;
        displayTablePage();
    });

    // SIP/DCA Calculate function
    document.getElementById('sip-calculate').addEventListener('click', function () {
        const sipAmount = FinancialCalculator.parseFormattedCurrency(document.getElementById('sip-amount').value);
        const rate = parseFloat(document.getElementById('sip-rate').value);
        const years = parseFloat(document.getElementById('sip-years').value);
        const growth = parseFloat(document.getElementById('sip-growth').value) || 0; // Default to 0 if empty
        const inflation = parseFloat(document.getElementById('sip-inflation').value) || 0; // Default to 0 if NaN or empty
        const frequency = document.getElementById('sip-frequency').value;

        // Validate inputs
        if (isNaN(sipAmount) || sipAmount <= 0) {
            alert('SIP/DCA Amount must be a positive number (decimals allowed).');
            return;
        }
        if (isNaN(rate) || rate < 0) {
            alert('Expected Return Rate (%) must be 0 or greater.');
            return;
        }
        if (isNaN(years) || years <= 0) {
            alert('Number of Years must be a positive number.');
            return;
        }
        if (!isNaN(growth) && growth < 0) {
            alert('SIP/DCA Amount Yearly Growth (%) cannot be negative.');
            return;
        }
        if (!isNaN(inflation) && inflation < 0) {
            alert('Inflation Rate (%) must be 0 or greater.');
            return;
        }

        // Calculate total invested amount for SIP/DCA
        let totalInvested = 0;
        const periodsPerYear = (frequency === 'monthly') ? 12 : 1;
        for (let year = 0; year < years; year++) {
            const currentSipAmount = sipAmount * Math.pow(1 + growth / 100, year);
            totalInvested += currentSipAmount * periodsPerYear;
        }

        // Calculate results using FinancialCalculator
        const { futureValue, presentValue } = FinancialCalculator.calculateSip(
            sipAmount, rate, years, growth, inflation, frequency
        );

        // Display results
        document.getElementById('result-values').innerHTML = `
            <div><span class="font-medium">Future Value:</span> ${futureValue.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</div>
            <div><span class="font-medium">Total Invested Amount:</span> ${totalInvested.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</div>
            <div><span class="font-medium">Present Value:</span> ${presentValue.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</div>
        `;

        // Show results section
        document.getElementById('results-column').classList.remove('hidden');
        document.getElementById('results').style.display = 'block';
        document.getElementById('yearly-breakdown').style.display = 'block';

        // Create chart
        const { labels, data } = FinancialCalculator.generateSipChartData(sipAmount, rate, years, growth, frequency);
        const ctx = document.getElementById('chart').getContext('2d');

        if (window.myChart) {
            window.myChart.destroy();
        }

        window.myChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Investment Growth',
                    data: data,
                    borderColor: 'rgb(59, 130, 246)',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                },
                layout: {
                    padding: {
                        top: 10,
                        bottom: 10,
                        left: 10,
                        right: 10
                    }
                }
            }
        });

        // Generate table data with debugging
        console.log('SIP Parameters:', { sipAmount, rate, years, growth, frequency });
        allRows = FinancialCalculator.generateSipYearlyBreakdown(sipAmount, rate, years, growth, frequency);
        console.log('Generated Rows:', allRows);

        // Display first page
        currentPage = 1;
        displayTablePage();
    });

    function displayTablePage() {
        const start = (currentPage - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        const rowsToShow = allRows.slice(start, end);

        document.getElementById('table-container').innerHTML = `
            <table class="yearly-breakdown-table">
                <thead>
                    <tr>
                        <th>Year</th>
                        <th>Start Amount</th>
                        <th>Growth</th>
                        <th>End Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${rowsToShow.map(row => `
                        <tr>
                            <td>${row.year}</td>
                            <td>${parseFloat(row.start.replace(/,/g, '')).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</td>
                            <td>${parseFloat(row.growth.replace(/,/g, '')).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</td>
                            <td>${parseFloat(row.end.replace(/,/g, '')).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;

        updatePagination();
    }

    function updatePagination() {
        const totalPages = Math.ceil(allRows.length / rowsPerPage);
        const paginationDiv = document.getElementById('pagination');
        paginationDiv.innerHTML = '';

        if (totalPages <= 1) return;

        // First button
        if (currentPage > 1) {
            const firstButton = document.createElement('button');
            firstButton.textContent = '« First';
            firstButton.className = 'bg-white border border-blue-500 px-3 py-1 rounded text-sm hover:bg-gray-100';
            firstButton.addEventListener('click', () => {
                currentPage = 1;
                displayTablePage();
            });
            paginationDiv.appendChild(firstButton);
        }

        // Previous button
        if (currentPage > 1) {
            const prevButton = document.createElement('button');
            prevButton.textContent = '‹ Previous';
            prevButton.className = 'bg-white border border-blue-500 px-3 py-1 rounded text-sm hover:bg-gray-100';
            prevButton.addEventListener('click', () => {
                currentPage--;
                displayTablePage();
            });
            paginationDiv.appendChild(prevButton);
        }

        // Page numbers
        const maxVisiblePages = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        if (startPage > 1) {
            const ellipsis = document.createElement('span');
            ellipsis.textContent = '...';
            ellipsis.className = 'px-2 text-sm';
            paginationDiv.appendChild(ellipsis);
        }

        for (let i = startPage; i <= endPage; i++) {
            const pageButton = document.createElement('button');
            pageButton.textContent = i;
            pageButton.className = `bg-white border border-blue-500 px-3 py-1 rounded text-sm hover:bg-gray-100 ${currentPage === i ? 'active' : ''}`;
            pageButton.addEventListener('click', () => {
                currentPage = i;
                displayTablePage();
            });
            paginationDiv.appendChild(pageButton);
        }

        if (endPage < totalPages) {
            const ellipsis = document.createElement('span');
            ellipsis.textContent = '...';
            ellipsis.className = 'px-2 text-sm';
            paginationDiv.appendChild(ellipsis);
        }

        // Next button
        if (currentPage < totalPages) {
            const nextButton = document.createElement('button');
            nextButton.textContent = 'Next ›';
            nextButton.className = 'bg-white border border-blue-500 px-3 py-1 rounded text-sm hover:bg-gray-100';
            nextButton.addEventListener('click', () => {
                currentPage++;
                displayTablePage();
            });
            paginationDiv.appendChild(nextButton);
        }

        // Last button
        if (currentPage < totalPages) {
            const lastButton = document.createElement('button');
            lastButton.textContent = 'Last »';
            lastButton.className = 'bg-white border border-blue-500 px-3 py-1 rounded text-sm hover:bg-gray-100';
            lastButton.addEventListener('click', () => {
                currentPage = totalPages;
                displayTablePage();
            });
            paginationDiv.appendChild(lastButton);
        }
    }

    // Clear Lumpsum inputs
    window.clearLumpsumInputs = function () {
        document.getElementById('amount').value = '';
        document.getElementById('rate').value = '';
        document.getElementById('years').value = '';
        document.getElementById('inflation').value = '';
        document.getElementById('results-column').classList.add('hidden');
    };

    // Clear SIP inputs
    window.clearSipInputs = function () {
        document.getElementById('sip-amount').value = '';
        document.getElementById('sip-rate').value = '';
        document.getElementById('sip-years').value = '';
        document.getElementById('sip-growth').value = '';
        document.getElementById('sip-inflation').value = '';
        document.getElementById('results-column').classList.add('hidden');
    };

    // Expose functions globally for the oninput attribute
    window.formatCurrency = FinancialCalculator.formatCurrency;
    window.parseFormattedCurrency = FinancialCalculator.parseFormattedCurrency;
});