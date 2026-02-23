// ============================================
// ADVANCED CHARTS MANAGEMENT
// ============================================

let mainChart = null;
let marginChart = null;
let distributionChart = null;
let currentPeriod = 'weekly';

// Initialize charts on page load
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('mainChart')) {
        initializeAllCharts();
        checkDataAvailability();
    }
});

// Switch between time periods
function switchPeriod(period) {
    currentPeriod = period;
    
    // Update active button
    document.querySelectorAll('.period-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.period === period) {
            btn.classList.add('active');
        }
    });

    // Update charts
    updateMainChart();
    updateMarginChart();
    updateDistributionChart();
    updateStats();
    
    // Smooth scroll
    document.querySelector('.chart-section').scrollIntoView({ behavior: 'smooth' });
}

// ============================================
// DATA PROCESSING BY PERIOD
// ============================================

function getChartDataByPeriod(period) {
    const history = DataManager.getHistory();
    
    if (history.length === 0) {
        return { labels: [], profits: [], dates: [] };
    }

    const now = new Date();
    let filtered = [];

    if (period === 'weekly') {
        // Last 7 days
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        filtered = history.filter(record => {
            const recordDate = new Date(parseInt(record.id.toString().substring(0, 13)));
            return recordDate >= sevenDaysAgo;
        });
    } else if (period === 'monthly') {
        // Last 30 days
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        filtered = history.filter(record => {
            const recordDate = new Date(parseInt(record.id.toString().substring(0, 13)));
            return recordDate >= thirtyDaysAgo;
        });
    } else if (period === 'yearly') {
        // Last 365 days
        const yearAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        filtered = history.filter(record => {
            const recordDate = new Date(parseInt(record.id.toString().substring(0, 13)));
            return recordDate >= yearAgo;
        });
    }

    if (filtered.length === 0) {
        return { labels: [], profits: [], dates: [] };
    }

    // Group by appropriate interval
    let grouped = {};

    filtered.forEach(record => {
        const recordDate = new Date(parseInt(record.id.toString().substring(0, 13)));
        let key;

        if (period === 'weekly') {
            key = recordDate.toLocaleDateString('id-ID', { month: 'short', day: 'numeric' });
        } else if (period === 'monthly') {
            key = recordDate.toLocaleDateString('id-ID', { year: '2-digit', month: 'short' });
        } else if (period === 'yearly') {
            key = recordDate.toLocaleDateString('id-ID', { year: 'numeric', month: 'short' });
        }

        if (!grouped[key]) {
            grouped[key] = [];
        }
        grouped[key].push({
            profit: record.netProfit,
            date: recordDate
        });
    });

    const labels = Object.keys(grouped);
    const profits = labels.map(label => {
        const sum = grouped[label].reduce((acc, item) => acc + item.profit, 0);
        const avg = sum / grouped[label].length;
        return avg;
    });
    const dates = labels.map(label => grouped[label][0].date);

    return { labels, profits, dates };
}

// ============================================
// MAIN CHART
// ============================================

function initializeAllCharts() {
    initializeMainChart();
    initializeMarginChart();
    initializeDistributionChart();
    updateStats();
}

function initializeMainChart() {
    const ctx = document.getElementById('mainChart');
    if (!ctx) return;

    const data = getChartDataByPeriod(currentPeriod);
    const isDarkMode = document.body.classList.contains('dark-mode');
    const colors = getAdvancedChartColors(isDarkMode);
    
    const bgColors = data.profits.map(profit => {
        return profit > 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)';
    });
    const borderColors = data.profits.map(profit => {
        return profit > 0 ? '#10b981' : '#ef4444';
    });

    mainChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.labels,
            datasets: [{
                label: 'Laba Bersih',
                data: data.profits,
                backgroundColor: bgColors,
                borderColor: borderColors,
                borderWidth: 2,
                borderRadius: 8,
                fill: true,
                pointBackgroundColor: borderColors,
                pointBorderColor: isDarkMode ? '#000000' : '#fff',
                pointBorderWidth: 2,
                pointRadius: 6,
                pointHoverRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        color: colors.textColor,
                        font: { size: 14, weight: '600' },
                        padding: 20
                    }
                },
                tooltip: {
                    backgroundColor: colors.tooltipBg,
                    padding: 12,
                    borderColor: colors.tooltipBorder,
                    borderWidth: 2,
                    borderRadius: 8,
                    titleColor: colors.tooltipTextColor,
                    bodyColor: colors.tooltipTextColor,
                    callbacks: {
                        label: function(context) {
                            return 'Rp ' + formatNumberWithSeparator(context.parsed.y);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: colors.gridColor,
                        drawBorder: false
                    },
                    ticks: {
                        color: colors.textColor,
                        callback: function(value) {
                            return 'Rp ' + formatNumberWithSeparator(value);
                        }
                    }
                },
                x: {
                    grid: { display: false },
                    ticks: {
                        color: colors.textColor
                    }
                }
            }
        }
    });
}

// Chart color helper for advanced charts
function getAdvancedChartColors(isDarkMode = false) {
    if (isDarkMode) {
        return {
            textColor: '#000000',  // Black for maximum visibility
            gridColor: 'rgba(148, 163, 184, 0.2)',
            tooltipBg: '#ffffff',  // White background for dark mode
            tooltipBorder: '#60a5fa',
            tooltipTextColor: '#000000'  // Black text
        };
    }
    return {
        textColor: '#374151',
        gridColor: 'rgba(226, 232, 240, 0.5)',
        tooltipBg: '#1f2937',
        tooltipBorder: '#3b82f6',
        tooltipTextColor: '#ffffff'
    };
}

function updateMainChart() {
    if (!mainChart) return;

    const data = getChartDataByPeriod(currentPeriod);
    const colors = data.profits.map(profit => {
        return profit > 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)';
    });
    const borderColors = data.profits.map(profit => {
        return profit > 0 ? '#10b981' : '#ef4444';
    });

    mainChart.data.labels = data.labels;
    mainChart.data.datasets[0].data = data.profits;
    mainChart.data.datasets[0].backgroundColor = colors;
    mainChart.data.datasets[0].borderColor = borderColors;
    mainChart.update();
}

// ============================================
// MARGIN CHART
// ============================================

function initializeMarginChart() {
    const ctx = document.getElementById('marginChart');
    if (!ctx) return;

    const history = DataManager.getHistory();
    const data = getChartDataByPeriod(currentPeriod);
    const isDarkMode = document.body.classList.contains('dark-mode');
    const colors = getAdvancedChartColors(isDarkMode);
    
    // Get margins for the filtered data
    let margins = [];
    if (data.labels.length > 0) {
        margins = history
            .filter(record => {
                const recordDate = new Date(parseInt(record.id.toString().substring(0, 13)));
                return data.dates.some(d => d.toDateString() === recordDate.toDateString());
            })
            .map(record => parseFloat(record.margin));
    }

    marginChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.labels,
            datasets: [{
                label: 'Margin Laba (%)',
                data: margins,
                borderColor: isDarkMode ? '#60a5fa' : '#3b82f6',
                backgroundColor: isDarkMode ? 'rgba(96, 165, 250, 0.05)' : 'rgba(59, 130, 246, 0.05)',
                fill: true,
                tension: 0.4,
                pointBackgroundColor: isDarkMode ? '#60a5fa' : '#3b82f6',
                pointBorderColor: isDarkMode ? '#000000' : '#fff',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        color: colors.textColor,
                        font: { size: 12, weight: '600' }
                    }
                },
                tooltip: {
                    backgroundColor: colors.tooltipBg,
                    padding: 12,
                    borderColor: colors.tooltipBorder,
                    borderWidth: 2,
                    borderRadius: 8,
                    titleColor: colors.tooltipTextColor,
                    bodyColor: colors.tooltipTextColor,
                    callbacks: {
                        label: function(context) {
                            return context.parsed.y.toFixed(2) + '%';
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    grid: {
                        color: colors.gridColor
                    },
                    ticks: {
                        color: colors.textColor,
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                },
                x: {
                    grid: { display: false },
                    ticks: {
                        color: colors.textColor
                    }
                }
            }
        }
    });
}

function updateMarginChart() {
    if (!marginChart) {
        initializeMarginChart();
        return;
    }

    const history = DataManager.getHistory();
    const data = getChartDataByPeriod(currentPeriod);
    
    let margins = [];
    if (data.labels.length > 0) {
        margins = history
            .filter(record => {
                const recordDate = new Date(parseInt(record.id.toString().substring(0, 13)));
                return data.dates.some(d => d.toDateString() === recordDate.toDateString());
            })
            .map(record => parseFloat(record.margin));
    }

    marginChart.data.labels = data.labels;
    marginChart.data.datasets[0].data = margins;
    marginChart.update();
}

// ============================================
// DISTRIBUTION CHART
// ============================================

function initializeDistributionChart() {
    const ctx = document.getElementById('distributionChart');
    if (!ctx) return;

    const data = getChartDataByPeriod(currentPeriod);
    const isDarkMode = document.body.classList.contains('dark-mode');
    const colors = getAdvancedChartColors(isDarkMode);
    
    const positiveCount = data.profits.filter(p => p > 0).length;
    const negativeCount = data.profits.filter(p => p < 0).length;
    const neutralCount = data.profits.filter(p => p === 0).length;

    distributionChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Laba ✓', 'Rugi ✗', 'Netral'],
            datasets: [{
                data: [positiveCount, negativeCount, neutralCount],
                backgroundColor: [
                    '#10b981',
                    '#ef4444',
                    isDarkMode ? '#64748b' : '#9ca3af'
                ],
                borderColor: isDarkMode ? '#000000' : '#fff',
                borderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: colors.textColor,
                        font: { size: 12, weight: '600' },
                        padding: 15
                    }
                },
                tooltip: {
                    backgroundColor: colors.tooltipBg,
                    padding: 12,
                    borderColor: colors.tooltipBorder,
                    borderWidth: 2,
                    borderRadius: 8,
                    titleColor: colors.tooltipTextColor,
                    bodyColor: colors.tooltipTextColor,
                    callbacks: {
                        label: function(context) {
                            const total = positiveCount + negativeCount + neutralCount;
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return context.label + ': ' + context.parsed + ' (' + percentage + '%)';
                        }
                    }
                }
            }
        }
    });
}

function updateDistributionChart() {
    if (!distributionChart) {
        initializeDistributionChart();
        return;
    }

    const data = getChartDataByPeriod(currentPeriod);
    const positiveCount = data.profits.filter(p => p > 0).length;
    const negativeCount = data.profits.filter(p => p < 0).length;
    const neutralCount = data.profits.filter(p => p === 0).length;

    distributionChart.data.datasets[0].data = [positiveCount, negativeCount, neutralCount];
    distributionChart.update();
}

// ============================================
// STATISTICS
// ============================================

function updateStats() {
    const data = getChartDataByPeriod(currentPeriod);
    
    if (data.labels.length === 0) {
        document.getElementById('totalProfit').textContent = 'Rp 0';
        document.getElementById('avgProfit').textContent = 'Rp 0';
        document.getElementById('maxProfit').textContent = 'Rp 0';
        document.getElementById('minProfit').textContent = 'Rp 0';
        return;
    }

    const totalProfit = data.profits.reduce((a, b) => a + b, 0);
    const avgProfit = totalProfit / data.profits.length;
    const maxProfit = Math.max(...data.profits);
    const minProfit = Math.min(...data.profits);
    
    const maxIndex = data.profits.indexOf(maxProfit);
    const minIndex = data.profits.indexOf(minProfit);

    document.getElementById('totalProfit').textContent = 'Rp ' + formatNumberWithSeparator(totalProfit);
    document.getElementById('totalProfit').parentElement.classList.toggle('positive', totalProfit > 0);
    document.getElementById('totalProfit').parentElement.classList.toggle('negative', totalProfit < 0);

    document.getElementById('avgProfit').textContent = 'Rp ' + formatNumberWithSeparator(avgProfit);
    document.getElementById('avgProfit').parentElement.classList.toggle('positive', avgProfit > 0);
    document.getElementById('avgProfit').parentElement.classList.toggle('negative', avgProfit < 0);

    document.getElementById('maxProfit').textContent = 'Rp ' + formatNumberWithSeparator(maxProfit);
    document.getElementById('maxProfitDate').textContent = data.labels[maxIndex] || 'Tanggal';
    document.getElementById('maxProfit').parentElement.classList.toggle('positive', maxProfit > 0);

    document.getElementById('minProfit').textContent = 'Rp ' + formatNumberWithSeparator(Math.abs(minProfit));
    document.getElementById('minProfitDate').textContent = data.labels[minIndex] || 'Tanggal';
    document.getElementById('minProfit').parentElement.classList.toggle('negative', minProfit < 0);
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function formatNumberWithSeparator(value) {
    return new Intl.NumberFormat('id-ID').format(Math.round(value));
}

function checkDataAvailability() {
    const history = DataManager.getHistory();
    const emptyState = document.getElementById('emptyState');
    
    if (history.length === 0) {
        emptyState.style.display = 'block';
        document.querySelector('.section-header').style.display = 'none';
        document.querySelector('.time-period-toggle').parentElement.style.display = 'none';
        document.querySelector('.chart-section').style.display = 'none';
        document.querySelector('[style*="margin-bottom: 40px;"]').style.display = 'none';
        document.querySelectorAll('.chart-section')[1]?.parentElement?.style && (document.querySelectorAll('.chart-section')[1].parentElement.style.display = 'none');
    }
}

// Export chart as image
function exportChartAsImage(chartId, filename) {
    const chart = mainChart;
    if (chart) {
        const link = document.createElement('a');
        link.href = chart.toBase64Image();
        link.download = filename || 'chart-laba.png';
        link.click();
    }
}

// ============================================
// PERIOD-SPECIFIC CALCULATIONS
// ============================================

function getPeriodLabel(period) {
    const labels = {
        'weekly': '7 Hari Terakhir',
        'monthly': '30 Hari Terakhir',
        'yearly': '365 Hari Terakhir'
    };
    return labels[period] || '';
}
