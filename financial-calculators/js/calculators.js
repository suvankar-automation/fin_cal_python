// financial-calculators/js/calculators.js

export class FinancialCalculator {
    // Format currency as user types, preserving decimals, with formatting on blur
    static formatCurrency(input) {
        let value = input.value; // Get the raw input value
        // Remove non-numeric characters except decimal point during typing
        value = value.replace(/[^0-9.]/g, '');

        // Ensure only one decimal point is allowed
        if (value) {
            const parts = value.split('.');
            if (parts.length > 2) {
                value = parts[0] + '.' + parts.slice(1).join(''); // Keep only the first decimal and combine remaining digits
            }
            input.value = value; // Set raw value during typing
        } else {
            input.value = '';
        }

        // Apply comma formatting only on blur (when focus leaves the input)
        input.addEventListener('blur', function () {
            let currentValue = input.value;
            if (currentValue) {
                const [integerPart, decimalPart = ''] = currentValue.split('.');
                const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
                input.value = decimalPart ? `${formattedInteger}.${decimalPart}` : formattedInteger;
            }
        });
    }

    // Parse formatted currency back to number, allowing decimals
    static parseFormattedCurrency(formattedValue) {
        const cleanedValue = formattedValue.replace(/[^0-9.]/g, ''); // Remove commas and other non-numeric characters except decimal
        const value = parseFloat(cleanedValue) || 0;
        return value;
    }

    // Calculate lumpsum results using a yearly rate of return
    static calculateLumpsum(amount, rate, years, inflation) {
        const futureValue = amount * Math.pow(1 + rate / 100, years);
        const presentValue = futureValue / Math.pow(1 + inflation / 100, years); // Inflation-adjusted present value
        return { futureValue, presentValue };
    }

    // Generate lumpsum yearly breakdown data
    static generateYearlyBreakdown(amount, rate, years) {
        const rows = [];
        for (let year = 1; year <= years; year++) {
            const start = amount * Math.pow(1 + rate / 100, year - 1);
            const end = amount * Math.pow(1 + rate / 100, year);
            const growth = end - start;
            rows.push({
                year,
                start: start.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ","),
                growth: growth.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ","),
                end: end.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")
            });
        }
        return rows;
    }

    // Generate lumpsum chart data
    static generateChartData(amount, rate, years) {
        const labels = Array.from({ length: years + 1 }, (_, i) => i);
        const data = labels.map(y => amount * Math.pow(1 + rate / 100, y));
        return { labels, data };
    }

    // Calculate SIP/DCA results with step-up SIP and yearly rate of return
    static calculateSip(sipAmount, rate, years, growth, inflation, frequency) {
        let futureValue = 0;
        const periodsPerYear = (frequency === 'monthly') ? 12 : 1;
        const totalPeriods = years * periodsPerYear;
        const monthlyRate = rate / 100 / periodsPerYear;

        for (let year = 0; year < years; year++) {
            const currentSipAmount = sipAmount * Math.pow(1 + growth / 100, year);
            const periodsInYear = (year === years - 1) ? (totalPeriods % periodsPerYear || periodsPerYear) : periodsPerYear;
            const fvAnnuity = currentSipAmount * (((Math.pow(1 + monthlyRate, periodsInYear) - 1) / monthlyRate) * (1 + monthlyRate)); // Beginning-of-period adjustment
            futureValue += fvAnnuity * Math.pow(1 + monthlyRate, (years - year - 1) * periodsPerYear);
        }

        const presentValue = futureValue / Math.pow(1 + inflation / 100, years); // Inflation-adjusted present value
        return { futureValue, presentValue };
    }

    // Generate SIP/DCA chart data with step-up SIP and yearly rate of return
    static generateSipChartData(sipAmount, rate, years, growth, frequency) {
        const labels = Array.from({ length: years + 1 }, (_, i) => i);
        const periodsPerYear = (frequency === 'monthly') ? 12 : 1;
        let currentValue = 0;
        const monthlyRate = rate / 100 / periodsPerYear;

        const data = labels.map(year => {
            for (let y = 0; y <= year; y++) {
                const currentSipAmount = sipAmount * Math.pow(1 + growth / 100, y);
                const periodsInYear = (y === years - 1) ? (years * periodsPerYear - (years - 1) * periodsPerYear) : periodsPerYear;
                const fvAnnuity = currentSipAmount * (((Math.pow(1 + monthlyRate, periodsInYear) - 1) / monthlyRate) * (1 + monthlyRate)); // Beginning-of-period
                currentValue += fvAnnuity / Math.pow(1 + monthlyRate, (years - y) * periodsPerYear);
            }
            return currentValue;
        });

        return { labels, data };
    }

    // Generate SIP/DCA yearly breakdown data with step-up SIP
    static generateSipYearlyBreakdown(sipAmount, rate, years, growth, frequency) {
        const rows = [];
        const periodsPerYear = (frequency === 'monthly') ? 12 : 1;
        const periodicRate = rate / 100 / periodsPerYear;

        let cumulativeValue = 0;
        let previousEndValue = 0; // Track previous end value as number (not formatted string)

        for (let year = 1; year <= years; year++) {
            const currentSipAmount = sipAmount * Math.pow(1 + growth / 100, year - 1);
            const yearlySipAmount = currentSipAmount * periodsPerYear;

            // ORIGINAL ACCURATE CALCULATION (unchanged)
            const startValue = cumulativeValue;
            cumulativeValue *= Math.pow(1 + periodicRate, periodsPerYear);
            for (let period = 1; period <= periodsPerYear; period++) {
                const periodsRemaining = periodsPerYear - period + 1;
                cumulativeValue += currentSipAmount * Math.pow(1 + periodicRate, periodsRemaining);
            }
            const yearGrowth = cumulativeValue - startValue - yearlySipAmount;

            // CALCULATE DISPLAY START AMOUNT (previous end + current SIP)
            const displayStartAmount = (year === 1) ? yearlySipAmount : (previousEndValue + yearlySipAmount);
            previousEndValue = cumulativeValue; // Store as number for next iteration

            rows.push({
                year,
                start: displayStartAmount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ","),
                growth: yearGrowth.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ","),
                end: cumulativeValue.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")
            });
        }

        return rows;
    }
}