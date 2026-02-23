// ============================================
// CHART CONFIGURATION & MANAGEMENT
// ============================================

let profitChart = null;

// Dark mode chart colors - ensure high contrast
function getChartColors(isDarkMode = false) {
    if (isDarkMode) {
        return {
            textColor: '#000000',  // Black for maximum visibility
            gridColor: 'rgba(148, 163, 184, 0.2)',
            tooltipBg: '#ffffff',  // White background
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

// Update chart colors for dark mode
function updateChartColors(isDarkMode) {
    if (!profitChart) return;
    
    const colors = getChartColors(isDarkMode);
    
    profitChart.options.plugins.legend.labels.color = colors.textColor;
    profitChart.options.plugins.tooltip.backgroundColor = colors.tooltipBg;
    profitChart.options.plugins.tooltip.borderColor = colors.tooltipBorder;
    profitChart.options.plugins.tooltip.titleColor = colors.tooltipTextColor;
    profitChart.options.plugins.tooltip.bodyColor = colors.tooltipTextColor;
    profitChart.options.scales.x.ticks.color = colors.textColor;
    profitChart.options.scales.y.ticks.color = colors.textColor;
    profitChart.options.scales.y.grid.color = colors.gridColor;
}

// Initialize chart
function initializeChart() {
    const ctx = document.getElementById('profitChart');
    
    if (!ctx) return;

    // Get historical data
    const chartData = getChartData();
    const isDarkMode = document.body.classList.contains('dark-mode');
    const colors = getChartColors(isDarkMode);

    profitChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: chartData.labels,
            datasets: [
                {
                    label: 'Laba Bersih',
                    data: chartData.profits,
                    backgroundColor: chartData.colors,
                    borderColor: chartData.borderColors,
                    borderWidth: 2,
                    borderRadius: 8,
                    tension: 0.1,
                    fill: true,
                    pointBackgroundColor: chartData.borderColors,
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 6,
                    pointHoverRadius: 8
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        color: colors.textColor,
                        font: {
                            size: 14,
                            weight: '600'
                        },
                        padding: 20,
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                tooltip: {
                    backgroundColor: colors.tooltipBg,
                    padding: 12,
                    titleFont: {
                        size: 14,
                        weight: '600'
                    },
                    bodyFont: {
                        size: 13
                    },
                    borderColor: colors.tooltipBorder,
                    borderWidth: 2,
                    borderRadius: 8,
                    displayColors: true,
                    padding: 16,
                    callbacks: {
                        title: function(context) {
                            return 'Laba Bersih';
                        },
                        label: function(context) {
                            let label = 'Rp ' + formatNumberWithSeparator(context.parsed.y);
                            if (context.parsed.y > 0) {
                                label += ' ✓';
                            } else if (context.parsed.y < 0) {
                                label += ' ✗';
                            }
                            return label;
                        },
                        afterLabel: function(context) {
                            const data = DataManager.getHistory();
                            const record = data[context.dataIndex];
                            if (record) {
                                return `Margin: ${record.margin}%`;
                            }
                        }
                    }
                }
            },
            scales: {
                x: {
                    display: true,
                    grid: {
                        display: false,
                        drawBorder: false
                    },
                    ticks: {
                        color: colors.textColor,
                        font: {
                            size: 12,
                            weight: '500'
                        },
                        padding: 10
                    }
                },
                y: {
                    display: true,
                    beginAtZero: true,
                    grid: {
                        color: colors.gridColor,
                        drawBorder: false,
                        borderDash: [5, 5]
                    },
                    ticks: {
                        color: colors.textColor,
                        font: {
                            size: 12,
                            weight: '500'
                        },
                        padding: 10,
                        callback: function(value) {
                            return 'Rp ' + formatNumberWithSeparator(value);
                        }
                    }
                }
            }
        }
    });
}

// Get chart data from history
function getChartData() {
    const history = DataManager.getHistory();
    
    // Limit to last 7 entries for better visualization
    const recentData = history.slice(-7);

    const labels = recentData.map((record, index) => {
        const date = new Date(parseInt(record.id.toString().substring(0, 13)));
        return date.toLocaleDateString('id-ID', { month: 'short', day: 'numeric' });
    });

    const profits = recentData.map(record => record.netProfit);
    
    const colors = recentData.map(record => {
        if (record.netProfit > 0) {
            return 'rgba(16, 185, 129, 0.1)'; // Green
        } else if (record.netProfit < 0) {
            return 'rgba(239, 68, 68, 0.1)'; // Red
        }
        return 'rgba(59, 130, 246, 0.1)'; // Blue
    });

    const borderColors = recentData.map(record => {
        if (record.netProfit > 0) {
            return '#10b981'; // Green
        } else if (record.netProfit < 0) {
            return '#ef4444'; // Red
        }
        return '#3b82f6'; // Blue
    });

    return { labels, profits, colors, borderColors };
}

// Update chart
function updateChart() {
    if (profitChart) {
        const chartData = getChartData();
        profitChart.data.labels = chartData.labels;
        profitChart.data.datasets[0].data = chartData.profits;
        profitChart.data.datasets[0].backgroundColor = chartData.colors;
        profitChart.data.datasets[0].borderColor = chartData.borderColors;
        
        // Animate chart update
        profitChart.options.animation = {
            duration: 750,
            easing: 'easeInOutQuart'
        };
        
        profitChart.update();
    }
}

// Format number with separator
function formatNumberWithSeparator(value) {
    return new Intl.NumberFormat('id-ID').format(Math.round(value));
}

// Alternative chart types
function switchChartType(type) {
    if (profitChart) {
        profitChart.config.type = type;
        profitChart.update();
    }
}

// Export chart as image
function exportChartAsImage() {
    if (profitChart) {
        const link = document.createElement('a');
        link.href = profitChart.toBase64Image();
        link.download = 'chart-laba-bersih.png';
        link.click();
    }
}
