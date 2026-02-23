// ============================================
// DATA MANAGEMENT
// ============================================

const DataManager = {
    STORAGE_KEY: 'umkm_profit_history',
    THEME_KEY: 'umkm_theme_mode',

    // Get all history records
    getHistory() {
        const data = localStorage.getItem(this.STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    },

    // Save a new record
    saveRecord(record) {
        const history = this.getHistory();
        record.id = Date.now();
        record.date = new Date().toLocaleString('id-ID', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        history.push(record);
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history));
        return record;
    },

    // Delete a specific record
    deleteRecord(id) {
        let history = this.getHistory();
        const originalLength = history.length;
        // Find the record and remove it using strict comparison
        history = history.filter(record => record.id !== parseInt(id));
        // Save the updated history back to localStorage
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history));
        const deleted = originalLength - history.length;
        console.log(`Record deleted. Removed: ${deleted}, Remaining: ${history.length}`);
    },

    // Clear all history
    clearHistory() {
        // Method 1: Remove the key entirely
        localStorage.removeItem(this.STORAGE_KEY);
        
        // Method 2: Verify it's removed
        const exists = localStorage.getItem(this.STORAGE_KEY);
        if (exists) {
            // If still there, set to empty array then remove
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify([]));
            localStorage.removeItem(this.STORAGE_KEY);
        }
        
        // Method 3: Final verification
        const final = localStorage.getItem(this.STORAGE_KEY);
        console.log('Clear history result. Storage exists:', final !== null);
    },

    // Update a record
    updateRecord(id, updatedData) {
        let history = this.getHistory();
        const index = history.findIndex(record => record.id === id);
        if (index !== -1) {
            history[index] = { ...history[index], ...updatedData };
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(history));
        }
    },

    // Dark mode functions
    getDarkMode() {
        const saved = localStorage.getItem(this.THEME_KEY);
        if (saved) return saved === 'true';
        // Check system preference
        return window.matchMedia('(prefers-color-scheme: dark)').matches;
    },

    setDarkMode(isDark) {
        localStorage.setItem(this.THEME_KEY, isDark);
        document.body.classList.toggle('dark-mode', isDark);
    }
};

// ============================================
// UTILITY FUNCTIONS
// ============================================

const Utils = {
    // Format number to Indonesian Rupiah
    formatCurrency(value) {
        if (isNaN(value) || value === '') return '0';
        return new Intl.NumberFormat('id-ID').format(Math.round(value));
    },

    // Parse currency string to number
    parseCurrency(value) {
        return parseInt(value.replace(/\D/g, '')) || 0;
    },

    // Validate input
    validateInputs(revenue, cogs, costs) {
        if (!revenue || revenue < 0) return false;
        if (!cogs || cogs < 0) return false;
        if (costs.some(cost => cost < 0)) return false;
        return true;
    },

    // Animate counter
    animateCounter(element, finalValue, duration = 600) {
        const startValue = 0;
        const increment = finalValue / (duration / 16);
        let currentValue = startValue;

        const counter = setInterval(() => {
            currentValue += increment;
            if ((increment > 0 && currentValue >= finalValue) ||
                (increment < 0 && currentValue <= finalValue)) {
                currentValue = finalValue;
                clearInterval(counter);
            }
            element.textContent = this.formatCurrency(currentValue);
        }, 16);
    },

    // Show toast notification
    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast ${type} show`;
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    },

    // Get profit color status
    getProfitStatus(profit) {
        return profit > 0 ? 'positive' : profit < 0 ? 'negative' : 'neutral';
    }
};

// ============================================
// CALCULATOR LOGIC
// ============================================

const Calculator = {
    // Calculate net profit
    calculateNetProfit(revenue, cogs, operatingCosts) {
        const totalOperatingCosts = operatingCosts.reduce((sum, cost) => sum + cost, 0);
        return revenue - cogs - totalOperatingCosts;
    },

    // Calculate profit margin
    calculateMargin(revenue, netProfit) {
        if (revenue === 0) return 0;
        return ((netProfit / revenue) * 100).toFixed(2);
    },

    // Get all operating costs
    getOperatingCosts() {
        const costInputs = document.querySelectorAll('.operating-cost');
        const costs = [];
        costInputs.forEach(input => {
            const value = parseInt(input.value) || 0;
            costs.push(value);
        });
        return costs;
    },

    // Get all operating cost labels
    getCostLabels() {
        const labels = [];
        document.querySelectorAll('.cost-label').forEach(label => {
            labels.push(label.value || 'Biaya Operasional');
        });
        return labels;
    }
};

// ============================================
// UI MANAGEMENT
// ============================================

const UIManager = {
    // Update profit display
    updateProfitDisplay(netProfit, margin) {
        const status = Utils.getProfitStatus(netProfit);
        const profitDisplay = document.getElementById('netProfitDisplay');
        const marginDisplay = document.getElementById('marginPercentage');
        const profitCard = document.querySelector('.profit-card');

        // Update classes
        profitCard.className = `result-card profit-card ${status}`;
        profitDisplay.className = `result-value ${status}`;
        marginDisplay.className = `margin-value ${status}`;

        // Animate counter
        Utils.animateCounter(document.getElementById('netProfitAmount'), Math.abs(netProfit));
        marginDisplay.textContent = Math.abs(margin) + '%';
    },

    // Update breakdown display
    updateBreakdownDisplay(revenue, cogs, operatingCosts) {
        document.getElementById('breakdownRevenue').textContent = Utils.formatCurrency(revenue);
        document.getElementById('breakdownCogs').textContent = Utils.formatCurrency(cogs);

        const totalOperatingCosts = operatingCosts.reduce((sum, cost) => sum + cost, 0);
        document.getElementById('breakdownOperating').textContent = Utils.formatCurrency(totalOperatingCosts);

        const netProfit = Calculator.calculateNetProfit(revenue, cogs, operatingCosts);
        document.getElementById('breakdownProfit').textContent = Utils.formatCurrency(Math.abs(netProfit));
    },

    // Add operating cost field
    addCostField() {
        const container = document.getElementById('operatingCostsContainer');
        const costIndex = container.children.length;

        const costItem = document.createElement('div');
        costItem.className = 'cost-item';
        costItem.innerHTML = `
            <div class="input-wrapper">
                <span class="currency-symbol">Rp</span>
                <input 
                    type="number" 
                    placeholder="Biaya Operasional" 
                    min="0" 
                    class="currency-input operating-cost"
                    data-cost-index="${costIndex}"
                >
            </div>
            <input 
                type="text" 
                placeholder="Nama biaya (opsional)" 
                class="cost-label"
                data-label-index="${costIndex}"
            >
            <button type="button" class="btn-remove-cost" data-index="${costIndex}">✕</button>
        `;

        container.appendChild(costItem);

        // Add event listeners
        const costInput = costItem.querySelector('.operating-cost');
        const labelInput = costItem.querySelector('.cost-label');
        const removeBtn = costItem.querySelector('.btn-remove-cost');

        costInput.addEventListener('input', handleCalculation);
        labelInput.addEventListener('input', handleCalculation);
        removeBtn.addEventListener('click', () => removeCostField(costIndex));

        // Update chart when new cost is added
        updateChart();
    },

    // Remove cost field
    removeCostField(index) {
        const container = document.getElementById('operatingCostsContainer');
        if (container.children.length > 1) {
            container.children[index].remove();
            handleCalculation();
            updateChart();
        } else {
            Utils.showToast('Minimal harus ada satu biaya operasional', 'warning');
        }
    },

    // Reset form
    resetForm() {
        document.getElementById('profitForm').reset();
        const container = document.getElementById('operatingCostsContainer');
        
        // Remove extra cost fields
        while (container.children.length > 1) {
            container.removeChild(container.lastChild);
        }

        // Reset first field
        container.querySelector('.operating-cost').value = '';
        container.querySelector('.cost-label').value = '';

        // Reset displays
        document.getElementById('netProfitAmount').textContent = '0';
        document.getElementById('marginPercentage').textContent = '0%';
        document.getElementById('breakdownRevenue').textContent = '0';
        document.getElementById('breakdownCogs').textContent = '0';
        document.getElementById('breakdownOperating').textContent = '0';
        document.getElementById('breakdownProfit').textContent = '0';

        // Reset card colors
        const profitCard = document.querySelector('.profit-card');
        const profitDisplay = document.getElementById('netProfitDisplay');
        profitCard.className = 'result-card profit-card';
        profitDisplay.className = 'result-value';

        Utils.showToast('Form berhasil direset', 'success');
    }
};

// ============================================
// EVENT HANDLERS
// ============================================

function handleCalculation() {
    const revenue = parseInt(document.getElementById('revenue').value) || 0;
    const cogs = parseInt(document.getElementById('cogs').value) || 0;
    const operatingCosts = Calculator.getOperatingCosts();

    if (revenue > 0 || cogs > 0 || operatingCosts.some(cost => cost > 0)) {
        const netProfit = Calculator.calculateNetProfit(revenue, cogs, operatingCosts);
        const margin = Calculator.calculateMargin(revenue, netProfit);

        UIManager.updateProfitDisplay(netProfit, margin);
        UIManager.updateBreakdownDisplay(revenue, cogs, operatingCosts);
        updateChart();
    }
}

function removeCostField(index) {
    UIManager.removeCostField(index);
}

// ============================================
// PAGE INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    // Initialize dark mode
    initializeDarkMode();
    
    // Check if we're on calculator page
    const profitForm = document.getElementById('profitForm');
    
    if (profitForm) {
        initializeCalculatorPage();
    } else {
        initializeHistoryPage();
    }
});

// ============================================
// DARK MODE INITIALIZATION
// ============================================

function initializeDarkMode() {
    const isDark = DataManager.getDarkMode();
    DataManager.setDarkMode(isDark);
    
    // Add event listener to dark mode toggle
    const darkModeBtn = document.getElementById('darkModeToggle');
    if (darkModeBtn) {
        darkModeBtn.addEventListener('click', () => {
            const currentDark = document.body.classList.contains('dark-mode');
            DataManager.setDarkMode(!currentDark);
            
            // Update charts if they exist
            if (mainChart) {
                updateChartColors(!currentDark);
                mainChart.update();
            }
        });
    }
}

function initializeCalculatorPage() {
    // Add event listeners
    document.getElementById('revenue').addEventListener('input', handleCalculation);
    document.getElementById('cogs').addEventListener('input', handleCalculation);
    document.querySelector('.operating-cost').addEventListener('input', handleCalculation);
    document.querySelector('.cost-label').addEventListener('input', handleCalculation);

    // Button listeners
    document.getElementById('addCostBtn').addEventListener('click', (e) => {
        e.preventDefault();
        UIManager.addCostField();
    });

    document.getElementById('resetBtn').addEventListener('click', (e) => {
        e.preventDefault();
        UIManager.resetForm();
    });

    document.getElementById('saveBtn').addEventListener('click', (e) => {
        e.preventDefault();
        saveToHistory();
    });

    // Initialize chart
    initializeChart();
}

function saveToHistory() {
    const revenue = parseInt(document.getElementById('revenue').value) || 0;
    const cogs = parseInt(document.getElementById('cogs').value) || 0;
    const operatingCosts = Calculator.getOperatingCosts();
    const costLabels = Calculator.getCostLabels();

    if (!Utils.validateInputs(revenue, cogs, operatingCosts)) {
        Utils.showToast('Mohon isi semua data dengan benar', 'error');
        return;
    }

    const netProfit = Calculator.calculateNetProfit(revenue, cogs, operatingCosts);
    const margin = Calculator.calculateMargin(revenue, netProfit);

    // AUTOMATIC ALLOCATION FORMULA
    // Working Capital: 60% of Revenue
    // Operational Costs: 10% of Revenue
    // Net Profit: 30% of Revenue
    //   From Net Profit:
    //   - Salary: 50%
    //   - Business Savings: 30%
    //   - Reserve Fund: 20%

    const workingCapital = Math.round(revenue * 0.60);
    const operationalCostAllocation = Math.round(revenue * 0.10);
    const netProfitAmount = Math.round(revenue * 0.30);
    
    const salary = Math.round(netProfitAmount * 0.50);
    const businessSavings = Math.round(netProfitAmount * 0.30);
    const reserveFund = Math.round(netProfitAmount * 0.20);

    const record = {
        revenue,
        cogs,
        operatingCosts,
        costLabels,
        netProfit,
        margin,
        // ALLOCATION DATA
        workingCapital,
        operationalCostAllocation,
        netProfitAmount,
        salary,
        businessSavings,
        reserveFund
    };

    DataManager.saveRecord(record);
    Utils.showToast('Data berhasil disimpan ke riwayat', 'success');
    
    // Update chart with new data
    updateChart();
    
    // Reset form after saving
    setTimeout(() => {
        UIManager.resetForm();
    }, 1500);
}

// ============================================
// HISTORY PAGE
// ============================================

function initializeHistoryPage() {
    const history = DataManager.getHistory();
    const emptyState = document.getElementById('emptyState');
    const historyContainer = document.getElementById('historyContainer');
    const historyList = document.getElementById('historyList');

    if (history.length === 0) {
        emptyState.style.display = 'block';
        historyContainer.style.display = 'none';
    } else {
        emptyState.style.display = 'none';
        historyContainer.style.display = 'block';

        // Render history cards
        historyList.innerHTML = '';
        history.reverse().forEach(record => {
            const card = createHistoryCard(record);
            historyList.appendChild(card);
        });
    }

    // Export button
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', exportToExcel);
    }

    // Clear history button
    const clearHistoryBtn = document.getElementById('clearHistoryBtn');
    if (clearHistoryBtn) {
        clearHistoryBtn.addEventListener('click', showDeleteModal);
    }

    // Modal actions
    const cancelBtn = document.getElementById('cancelBtn');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', hideDeleteModal);
    }
    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener('click', confirmClearHistory);
    }
}

function createHistoryCard(record) {
    const card = document.createElement('div');
    const status = Utils.getProfitStatus(record.netProfit);
    card.className = `history-card ${status}`;
    card.setAttribute('data-record-id', record.id);

    const costDetails = record.costLabels.map((label, i) => {
        return `<div class="history-detail-item">
                    <span class="history-detail-label">${label}:</span>
                    <span class="history-detail-value">Rp ${Utils.formatCurrency(record.operatingCosts[i])}</span>
                </div>`;
    }).join('');

    card.innerHTML = `
        <div class="history-date">${record.date}</div>
        <div class="history-profit ${status}">
            <span class="currency-symbol">Rp</span>
            ${Utils.formatCurrency(Math.abs(record.netProfit))}
        </div>
        <div class="history-details">
            <div class="history-detail-item">
                <span class="history-detail-label">Omzet:</span>
                <span class="history-detail-value">Rp ${Utils.formatCurrency(record.revenue)}</span>
            </div>
            <div class="history-detail-item">
                <span class="history-detail-label">HPP:</span>
                <span class="history-detail-value">Rp ${Utils.formatCurrency(record.cogs)}</span>
            </div>
            ${costDetails}
            <div class="history-detail-item" style="border-top: 1px solid rgba(0,0,0,0.1); margin-top: 10px; padding-top: 10px;">
                <span class="history-detail-label">Margin:</span>
                <span class="history-detail-value">${record.margin}%</span>
            </div>
        </div>
        <div class="history-card-actions">
            <button class="btn-edit" data-id="${record.id}" onclick="editRecord('${record.id}')">✏️ Edit</button>
            <button class="btn-delete-card" data-id="${record.id}" onclick="deleteRecord('${record.id}')">🗑️ Hapus</button>
        </div>
    `;

    return card;
}

function editRecord(id) {
    const history = DataManager.getHistory();
    const record = history.find(r => r.id == id);
    
    if (record) {
        // Go to calculator and fill with record data
        document.getElementById('revenue').value = record.revenue;
        document.getElementById('cogs').value = record.cogs;
        
        // Clear existing cost fields
        const container = document.getElementById('operatingCostsContainer');
        while (container.children.length > 1) {
            container.removeChild(container.lastChild);
        }
        
        // Set first field and add new ones
        const firstInput = container.querySelector('.operating-cost');
        firstInput.value = record.operatingCosts[0];
        container.querySelector('.cost-label').value = record.costLabels[0];
        
        // Add additional cost fields
        for (let i = 1; i < record.operatingCosts.length; i++) {
            UIManager.addCostField();
            const costInputs = document.querySelectorAll('.operating-cost');
            const labels = document.querySelectorAll('.cost-label');
            costInputs[i].value = record.operatingCosts[i];
            labels[i].value = record.costLabels[i];
        }
        
        // Trigger calculation and navigate
        handleCalculation();
        window.location.href = 'index.html';
    }
}

function deleteRecord(id) {
    if (confirm('Yakin ingin menghapus data ini?')) {
        // Convert id to number to match storage
        const numericId = parseInt(id);
        
        // Delete from DataManager
        DataManager.deleteRecord(numericId);
        
        // Verify deletion worked
        const history = DataManager.getHistory();
        const stillExists = history.some(record => record.id === numericId);
        
        if (stillExists) {
            Utils.showToast('Gagal menghapus data', 'error');
            return;
        }
        
        Utils.showToast('Data berhasil dihapus', 'success');
        
        // ALWAYS reload to fetch fresh data from localStorage
        setTimeout(() => {
            location.reload();
        }, 800);
    }
}

function showDeleteModal() {
    const modal = document.getElementById('deleteModal');
    if (modal) {
        modal.classList.add('show');
        // Prevent body scroll when modal is open
        document.body.style.overflow = 'hidden';
    }
}

function hideDeleteModal() {
    const modal = document.getElementById('deleteModal');
    if (modal) {
        modal.classList.remove('show');
        // Re-enable body scroll
        document.body.style.overflow = 'auto';
    }
}

function confirmClearHistory() {
    // Clear all history
    DataManager.clearHistory();
    
    // Verify it's cleared
    const history = DataManager.getHistory();
    if (history.length > 0) {
        Utils.showToast('Gagal menghapus semua riwayat', 'error');
        return;
    }
    
    hideDeleteModal();
    Utils.showToast('Semua riwayat berhasil dihapus', 'success');
    
    // Reload page to show empty state
    setTimeout(() => {
        location.reload();
    }, 1000);
}

function exportToExcel() {
    const history = DataManager.getHistory();
    
    if (history.length === 0) {
        Utils.showToast('Tidak ada data untuk diekspor', 'warning');
        return;
    }

    // Prepare data for export
    const dataToExport = history.map(record => ({
        'Tanggal': record.date,
        'Omzet (Rp)': record.revenue,
        'HPP (Rp)': record.cogs,
        'Biaya Operasional (Rp)': record.operatingCosts.reduce((a, b) => a + b, 0),
        'Laba Bersih (Rp)': record.netProfit,
        'Margin Laba (%)': record.margin
    }));

    // Create workbook
    const ws = XLSX.utils.json_to_sheet(dataToExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Riwayat Laba');

    // Set column widths
    ws['!cols'] = [
        { wch: 20 },
        { wch: 15 },
        { wch: 15 },
        { wch: 20 },
        { wch: 15 },
        { wch: 15 }
    ];

    // Generate filename with current date
    const now = new Date();
    const filename = `Riwayat_Laba_${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}.xlsx`;

    // Download
    XLSX.writeFile(wb, filename);
    Utils.showToast('Data berhasil diekspor', 'success');
}
