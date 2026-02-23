// ============================================
// ALLOCATION DASHBOARD
// ============================================

let revenueAllocationChart = null;
let profitAllocationChart = null;
let currentPeriod = 'daily';

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('totalRevenueValue')) {
        initializeBalancePage();
    }
});

function initializeBalancePage() {
    updateAllocation('daily');
    
    // Listen for dark mode changes
    const darkModeBtn = document.getElementById('darkModeToggle');
    if (darkModeBtn) {
        darkModeBtn.addEventListener('click', () => {
            setTimeout(() => {
                const data = getAggregatedData(getFilteredData(currentPeriod));
                updateCharts(data);
            }, 100);
        });
    }
}

// ============================================
// PERIOD SELECTION
// ============================================

function changePeriod(period) {
    currentPeriod = period;
    
    // Update active button
    document.querySelectorAll('.period-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    updateAllocation(period);
}

// ============================================
// DATA FILTERING
// ============================================

function getFilteredData(period) {
    const history = DataManager.getHistory();
    const now = new Date();
    
    return history.filter(record => {
        const dateParts = record.date.split(',')[0].trim();
        
        const months = {
            'Januari': 0, 'Februari': 1, 'Maret': 2, 'April': 3, 'Mei': 4, 'Juni': 5,
            'Juli': 6, 'Agustus': 7, 'September': 8, 'Oktober': 9, 'November': 10, 'Desember': 11
        };
        
        const parts = dateParts.split(' ');
        const day = parseInt(parts[0]);
        const month = months[parts[1]];
        const year = parseInt(parts[2]);
        
        const recordDate = new Date(year, month, day);
        recordDate.setHours(0, 0, 0, 0);
        
        const todayDate = new Date(now);
        todayDate.setHours(0, 0, 0, 0);
        
        switch(period) {
            case 'daily':
                return recordDate.getTime() === todayDate.getTime();
            
            case 'weekly':
                const sevenDaysAgo = new Date(todayDate);
                sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
                return recordDate >= sevenDaysAgo && recordDate <= todayDate;
            
            case 'monthly':
                return recordDate.getMonth() === todayDate.getMonth() && 
                       recordDate.getFullYear() === todayDate.getFullYear();
            
            case 'yearly':
                return recordDate.getFullYear() === todayDate.getFullYear();
            
            default:
                return true;
        }
    });
}

// ============================================
// DATA AGGREGATION
// ============================================

function getAggregatedData(filtered) {
    let totalRevenue = 0;
    let totalWorkingCapital = 0;
    let totalOperationalCost = 0;
    let totalNetProfit = 0;
    let totalSalary = 0;
    let totalBusinessSavings = 0;
    let totalReserveFund = 0;
    
    filtered.forEach(record => {
        totalRevenue += record.revenue || 0;
        totalWorkingCapital += record.workingCapital || 0;
        totalOperationalCost += record.operationalCostAllocation || 0;
        totalNetProfit += record.netProfitAmount || 0;
        totalSalary += record.salary || 0;
        totalBusinessSavings += record.businessSavings || 0;
        totalReserveFund += record.reserveFund || 0;
    });
    
    return {
        count: filtered.length,
        totalRevenue,
        totalWorkingCapital,
        totalOperationalCost,
        totalNetProfit,
        totalSalary,
        totalBusinessSavings,
        totalReserveFund,
        entries: filtered.reverse()
    };
}

// ============================================
// UPDATE ALLOCATION
// ============================================

function updateAllocation(period) {
    const filtered = getFilteredData(period);
    const data = getAggregatedData(filtered);
    
    // Update summary cards
    document.getElementById('totalRevenueValue').textContent = Utils.formatCurrency(data.totalRevenue);
    document.getElementById('netProfitValue').textContent = Utils.formatCurrency(data.totalNetProfit);
    document.getElementById('totalEntriesValue').textContent = data.count;
    
    // Update allocation breakdown
    document.getElementById('wcTotal').textContent = Utils.formatCurrency(data.totalWorkingCapital);
    document.getElementById('opTotal').textContent = Utils.formatCurrency(data.totalOperationalCost);
    document.getElementById('npTotal').textContent = Utils.formatCurrency(data.totalNetProfit);
    
    document.getElementById('salaryTotal').textContent = Utils.formatCurrency(data.totalSalary);
    document.getElementById('savingsTotal').textContent = Utils.formatCurrency(data.totalBusinessSavings);
    document.getElementById('reserveTotal').textContent = Utils.formatCurrency(data.totalReserveFund);
    
    // Update charts
    updateCharts(data);
    
    // Update recent entries
    displayRecentEntries(data.entries);
}

// ============================================
// CHARTS
// ============================================

function updateCharts(data) {
    const isDarkMode = document.body.classList.contains('dark-mode');
    
    // Chart 1: Revenue Allocation (60% WC, 10% Op Cost, 30% Net Profit)
    updateRevenueAllocationChart(isDarkMode);
    
    // Chart 2: Net Profit Allocation (50% Salary, 30% Savings, 20% Reserve)
    updateProfitAllocationChart(isDarkMode);
}

function updateRevenueAllocationChart(isDarkMode) {
    const ctx = document.getElementById('revenueAllocationChart');
    if (!ctx) return;
    
    if (revenueAllocationChart) {
        revenueAllocationChart.destroy();
    }
    
    revenueAllocationChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Modal Kerja (60%)', 'Biaya Operasional (10%)', 'Net Profit (30%)'],
            datasets: [{
                data: [60, 10, 30],
                backgroundColor: [
                    '#3b82f6',  // Blue - Working Capital
                    '#ef4444',  // Red - Operational Cost
                    '#10b981'   // Green - Net Profit
                ],
                borderColor: isDarkMode ? '#000000' : '#ffffff',
                borderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: isDarkMode ? '#f1f5f9' : '#374151',
                        font: { size: 12, weight: '600' },
                        padding: 15
                    }
                },
                tooltip: {
                    backgroundColor: isDarkMode ? '#ffffff' : '#1f2937',
                    padding: 12,
                    borderColor: '#3b82f6',
                    borderWidth: 2,
                    borderRadius: 8,
                    titleColor: isDarkMode ? '#000000' : '#ffffff',
                    bodyColor: isDarkMode ? '#000000' : '#ffffff',
                    callbacks: {
                        label: function(context) {
                            return context.label + ': ' + context.parsed + '%';
                        }
                    }
                }
            }
        }
    });
}

function updateProfitAllocationChart(isDarkMode) {
    const ctx = document.getElementById('profitAllocationChart');
    if (!ctx) return;
    
    if (profitAllocationChart) {
        profitAllocationChart.destroy();
    }
    
    profitAllocationChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Salary (50%)', 'Business Savings (30%)', 'Reserve Fund (20%)'],
            datasets: [{
                data: [50, 30, 20],
                backgroundColor: [
                    '#f59e0b',  // Amber - Salary
                    '#8b5cf6',  // Purple - Business Savings
                    '#06b6d4'   // Cyan - Reserve Fund
                ],
                borderColor: isDarkMode ? '#000000' : '#ffffff',
                borderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: isDarkMode ? '#f1f5f9' : '#374151',
                        font: { size: 12, weight: '600' },
                        padding: 15
                    }
                },
                tooltip: {
                    backgroundColor: isDarkMode ? '#ffffff' : '#1f2937',
                    padding: 12,
                    borderColor: '#f59e0b',
                    borderWidth: 2,
                    borderRadius: 8,
                    titleColor: isDarkMode ? '#000000' : '#ffffff',
                    bodyColor: isDarkMode ? '#000000' : '#ffffff',
                    callbacks: {
                        label: function(context) {
                            return context.label + ': ' + context.parsed + '%';
                        }
                    }
                }
            }
        }
    });
}

// ============================================
// DISPLAY RECENT ENTRIES
// ============================================

function displayRecentEntries(entries) {
    const container = document.getElementById('recentEntriesContainer');
    
    if (entries.length === 0) {
        container.innerHTML = `
            <p style="text-align: center; color: var(--gray-500); padding: 40px 20px;">
                Belum ada data penjualan. Mulai dengan menambahkan data di halaman Kalkulator.
            </p>
        `;
        return;
    }
    
    container.innerHTML = entries.slice(0, 10).map(entry => `
        <div class="recent-entry-card">
            <div class="entry-date">${entry.date}</div>
            <div class="entry-details">
                <div class="entry-section">
                    <strong style="color: var(--primary-color);">Revenue & Allocation:</strong>
                    <div class="entry-row">
                        <span>💵 Revenue:</span>
                        <span class="entry-value">Rp ${Utils.formatCurrency(entry.revenue)}</span>
                    </div>
                    <div class="entry-row">
                        <span>📦 Modal Kerja (60%):</span>
                        <span class="entry-value">Rp ${Utils.formatCurrency(entry.workingCapital)}</span>
                    </div>
                    <div class="entry-row">
                        <span>⚙️ Op Cost (10%):</span>
                        <span class="entry-value">Rp ${Utils.formatCurrency(entry.operationalCostAllocation)}</span>
                    </div>
                </div>
                <div class="entry-section">
                    <strong style="color: #10b981;">Net Profit & Distribution:</strong>
                    <div class="entry-row">
                        <span>📈 Net Profit (30%):</span>
                        <span class="entry-value profit">Rp ${Utils.formatCurrency(entry.netProfitAmount)}</span>
                    </div>
                    <div class="entry-row">
                        <span>💼 Salary (50%):</span>
                        <span class="entry-value">Rp ${Utils.formatCurrency(entry.salary)}</span>
                    </div>
                    <div class="entry-row">
                        <span>🏦 Savings (30%):</span>
                        <span class="entry-value">Rp ${Utils.formatCurrency(entry.businessSavings)}</span>
                    </div>
                    <div class="entry-row">
                        <span>🔒 Reserve (20%):</span>
                        <span class="entry-value">Rp ${Utils.formatCurrency(entry.reserveFund)}</span>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}
