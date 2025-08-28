// Chart functionality
function setupChart() {
    // Add the Chart.js library dynamically
    const chartScript = document.createElement('script');
    chartScript.src = 'https://cdn.jsdelivr.net/npm/chart.js';
    document.head.appendChild(chartScript);
    
    chartScript.onload = function() {
        // Create chart container if it doesn't exist
        if (!document.getElementById('chart-container')) {
            const tableContainer = document.querySelector('.table-container');
            
            // Create chart section
            const chartSection = document.createElement('div');
            chartSection.className = 'chart-section';
            chartSection.innerHTML = `
                <h2>Analisis Data Tuntutan</h2>
                <div class="chart-controls">
                    <div class="dropdown">
                        <label for="chart-month">Bulan</label>
                        <select id="chart-month">
                            <option value="1">Januari</option>
                            <option value="2">Februari</option>
                            <option value="3">Mac</option>
                            <option value="4">April</option>
                            <option value="5">Mei</option>
                            <option value="6">Jun</option>
                            <option value="7">Julai</option>
                            <option value="8">Ogos</option>
                            <option value="9">September</option>
                            <option value="10">Oktober</option>
                            <option value="11">November</option>
                            <option value="12">Disember</option>
                        </select>
                    </div>
                    
                    <div class="dropdown">
                        <label for="chart-year">Tahun</label>
                        <select id="chart-year"></select>
                    </div>
                    
                    <button id="update-chart">Kemaskini Carta</button>
                </div>
                <div class="chart-container">
                    <canvas id="data-chart"></canvas>
                </div>
            `;
            
            // Insert chart section before the table container
            tableContainer.parentNode.insertBefore(chartSection, tableContainer);
            
            // Populate year dropdown for chart
            const chartYearSelect = document.getElementById('chart-year');
            for (let year = 2025; year >= 2020; year--) {
                const option = document.createElement('option');
                option.value = year;
                option.textContent = year;
                chartYearSelect.appendChild(option);
            }
            
            // Set current month and year as default
            const currentDate = new Date();
            document.getElementById('chart-month').value = currentDate.getMonth() + 1;
            
            // Initialize the chart
            createChart();
            
            // Add event listener for update button
            document.getElementById('update-chart').addEventListener('click', function() {
                updateChart();
            });
        }
    };
}

// Create the initial chart
function createChart() {
    const ctx = document.getElementById('data-chart').getContext('2d');
    
    // Get data from the table
    const tableData = getTableData();
    
    // Extract the parlimens and amounts for the chart
    const parlimens = tableData.map(item => item.parlimen);
    const amounts = tableData.map(item => item.jumlah);
    
    // Create the chart
    window.dataChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: parlimens,
            datasets: [{
                label: 'Jumlah (RM)',
                data: amounts,
                backgroundColor: 'rgba(54, 162, 235, 0.7)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Jumlah (RM)'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Parlimen'
                    }
                }
            },
            plugins: {
                title: {
                    display: true,
                    text: 'Jumlah Tuntutan Mengikut Parlimen'
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `Jumlah: RM ${context.raw.toFixed(2)}`;
                        }
                    }
                }
            }
        }
    });
}

// Update the chart with new data based on selected month and year
function updateChart() {
    const month = document.getElementById('chart-month').value;
    const year = document.getElementById('chart-year').value;
    
    // In a real application, you would fetch data for the selected month and year
    // For this demo, we'll simulate different data for different months
    
    // Get base data from the table
    const tableData = getTableData();
    
    // Simulate different data based on month and year
    // For demo purposes we're just adding some random variation
    const seed = parseInt(month) + parseInt(year);
    const adjustedData = tableData.map(item => {
        // Create a pseudo-random adjustment factor based on month and year
        const adjustmentFactor = (Math.sin(seed * item.id) + 1) * 0.3 + 0.7;
        
        return {
            parlimen: item.parlimen,
            jumlah: item.jumlah * adjustmentFactor
        };
    });
    
    // Extract the parlimens and adjusted amounts for the chart
    const parlimens = adjustedData.map(item => item.parlimen);
    const amounts = adjustedData.map(item => item.jumlah);
    
    // Update the chart
    window.dataChart.data.labels = parlimens;
    window.dataChart.data.datasets[0].data = amounts;
    window.dataChart.options.plugins.title.text = `Jumlah Tuntutan Mengikut Parlimen - ${getMonthName(month)} ${year}`;
    window.dataChart.update();
}

// Helper function to get the month name
function getMonthName(monthNumber) {
    const months = [
        'Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun',
        'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'
    ];
    return months[parseInt(monthNumber) - 1];
}

// Helper function to get data from table data variable (or you could read from the actual table)
function getTableData() {
    // In a real application, you would get this from your data source
    // For this demo, we're using the predefined tableData
    return [
        {
            id: 1,
            parlimen: 'Bukit Bintang',
            jumlah: 2460.24
        },
        {
            id: 2,
            parlimen: 'Wangsa Maju',
            jumlah: 473.11
        },
        {
            id: 3,
            parlimen: 'Segambut',
            jumlah: 13.72
        }
    ];
}