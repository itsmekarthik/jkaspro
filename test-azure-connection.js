const express = require('express');
const sql = require('mssql');
const cors = require('cors');

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Azure SQL Database configuration
const dbConfig = {
    user: 'jkasadmin',
    password: 'P@ssw0rd',
    server: 'jkas-server.database.windows.net',
    database: 'jkasdb',
    options: {
        encrypt: true, // Required for Azure SQL
        trustServerCertificate: false, // Set to false for Azure
        enableArithAbort: true
    }
};

// Connect to database
async function connectDB() {
    try {
        await sql.connect(dbConfig);
        console.log('Connected to Azure SQL Database: jkasdb');
    } catch (err) {
        console.error('Database connection failed:', err);
    }
}

// Initialize database connection
connectDB();

// API endpoint to get tuntutan data
app.get('/api/tuntutan', async (req, res) => {
    try {
        let query = `
            SELECT 
                id,
                lokasi,
                frekuensi,
                parlimen,
                catatan
            FROM omp_baru 
            WHERE 1=1
        `;
        
        const request = sql.request();
        
        if (req.query.parlimen) {
            query += ' AND parlimen = @parlimen';
            request.input('parlimen', sql.NVarChar, req.query.parlimen);
        }
        
        if (req.query.tahun) {
            query += ' AND YEAR(created_date) = @tahun';
            request.input('tahun', sql.Int, req.query.tahun);
        }
        
        const result = await request.query(query);
        
        const formattedData = result.recordset.map(row => ({
            id: row.id,
            butir: row.lokasi || 'TBD',
            jenisAktiviti: 'TBD', // Will be updated later
            frekuensi: row.frekuensi || 0,
            inventori: 0, // Will be updated later
            unitUkuran: 'TBD', // Will be updated later
            kadarHarga: 0, // Will be updated later
            jumlah: 0, // Will be updated later
            jumlahKeseluruhan: 0, // Will be updated later
            parlimen: row.parlimen || '',
            catatan: row.catatan || '',
            checked: false
        }));
        
        res.json(formattedData);
    } catch (err) {
        console.error('Error fetching tuntutan data:', err);
        res.status(500).json({ error: 'Failed to fetch tuntutan data' });
    }
});

// API endpoint to get parlimen list
app.get('/api/parlimen-list', async (req, res) => {
    try {
        const query = `
            SELECT DISTINCT parlimen 
            FROM omp_baru 
            WHERE parlimen IS NOT NULL AND parlimen != ''
            ORDER BY parlimen
        `;
        
        const result = await sql.query(query);
        const parlimenList = result.recordset.map(row => row.parlimen);
        
        res.json(parlimenList);
    } catch (err) {
        console.error('Error fetching parlimen list:', err);
        res.status(500).json({ error: 'Failed to fetch parlimen list' });
    }
});

// API endpoint to get chart data
app.get('/api/chart-data', async (req, res) => {
    try {
        const { view, month, year } = req.query;
        
        let groupByColumn = view === 'parlimen' ? 'parlimen' : 'lokasi';
        
        const query = `
            SELECT 
                ${groupByColumn} as category,
                COUNT(*) as total
            FROM omp_baru 
            WHERE ${groupByColumn} IS NOT NULL 
            AND ${groupByColumn} != ''
            GROUP BY ${groupByColumn}
            ORDER BY total DESC
        `;
        
        const result = await sql.query(query);
        
        const chartData = {
            labels: result.recordset.map(row => row.category),
            values: result.recordset.map(row => row.total || 0)
        };
        
        res.json(chartData);
    } catch (err) {
        console.error('Error fetching chart data:', err);
        res.status(500).json({ error: 'Failed to fetch chart data' });
    }
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
    console.log('Connected to Azure SQL Database');
});