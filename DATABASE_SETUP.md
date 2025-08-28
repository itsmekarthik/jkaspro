# JKAS Kewangan Database Setup

## Prerequisites
1. SQL Server installed and running
2. Node.js installed
3. Database "JKAS" created
4. Table "omp_baru" exists with the required columns

## Database Setup Instructions

### 1. Install Dependencies
```cmd
npm install
```

### 2. Database Configuration
The server is configured to connect to:
- **Server**: localhost
- **Database**: JKAS
- **Username**: sa
- **Password**: P@ssw0rd

### 3. Required Table Structure
Make sure your `omp_baru` table has these columns:
- `lokasi` (for Butir-butir)
- `frekuensi` (for Frekuensi/Bulan)
- `parlimen` (for Parlimen)
- `catatan` (for Catatan)

**Note**: The following columns are currently marked as "TBD" and will need to be mapped later:
- Jenis Aktiviti Kerja
- Inventori/Luas
- Unit Ukuran
- Kadar Harga P/Bulan RM
- Jumlah
- Jumlah Keseluruhan Bulan Semasa RM

### 4. Start the Server
```cmd
node kewangan-server.js
```

### 5. Access the Application
Open your browser and go to: http://localhost:3001/kewangan.html

## API Endpoints

- `GET /api/tuntutan` - Get tuntutan data with optional filters
- `GET /api/parlimen-list` - Get list of distinct parlimen values
- `GET /api/chart-data` - Get chart data grouped by parlimen or jenis aktiviti

## Troubleshooting

### Connection Issues
1. Ensure SQL Server is running
2. Check if the JKAS database exists
3. Verify username and password are correct
4. Make sure TCP/IP is enabled in SQL Server Configuration Manager

### Data Issues
1. Check if the omp_baru table exists
2. Verify the required columns are present
3. Ensure there is data in the table

### Port Issues
If port 3001 is in use, you can change it in `kewangan-server.js` line 6:
```javascript
const port = 3001; // Change this to another port
```

## Next Steps
Once you provide the column names for the "TBD" fields, update the SQL query in `kewangan-server.js` around line 30-40 to map the correct columns.
