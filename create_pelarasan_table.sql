-- Create table for Pelarasan (Adjustment) system
-- This table stores adjustment requests for waste management services
-- Use the same database as kewangan system

USE jkas_db;
GO

-- Drop table if exists (for clean installation)
IF EXISTS (SELECT * FROM sysobjects WHERE name='pelarasan' AND xtype='U')
    DROP TABLE pelarasan;
GO

-- Create the main pelarasan table
CREATE TABLE pelarasan (
    id INT PRIMARY KEY IDENTITY(1,1),
    nama_alamat NVARCHAR(2000) NOT NULL,
    perkhidmatan NVARCHAR(200) NOT NULL,
    inventori_asal NVARCHAR(200) NOT NULL,
    inventori_details NVARCHAR(MAX), -- JSON string to store bilangan and kadar asal details
    total_bilangan DECIMAL(15,2) DEFAULT 0,
    tarikh_cadangan DATE NOT NULL,
    jumlah_bulan INT NOT NULL,
    jumlah_cadangan DECIMAL(15,2) NOT NULL,
    sebab_pemotongan NVARCHAR(300) NOT NULL,
    sebab_lain_text NVARCHAR(2000) NULL,
    keputusan_mesyuarat NVARCHAR(2000) NOT NULL,
    status NVARCHAR(50) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Completed')),
    tarikh_daftar DATETIME DEFAULT GETDATE(),
    tarikh_selesai DATETIME NULL,
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE()
);
GO

-- Create indexes for better performance
CREATE INDEX idx_pelarasan_status ON pelarasan(status);
CREATE INDEX idx_pelarasan_tarikh_cadangan ON pelarasan(tarikh_cadangan);
CREATE INDEX idx_pelarasan_created_at ON pelarasan(created_at);
CREATE INDEX idx_pelarasan_perkhidmatan ON pelarasan(perkhidmatan);
GO

-- Add extended properties (comments) to document the table structure
EXEC sp_addextendedproperty 
    @name = N'MS_Description', 
    @value = N'Table to store waste management service adjustment requests', 
    @level0type = N'SCHEMA', @level0name = dbo, 
    @level1type = N'TABLE', @level1name = pelarasan;
GO

EXEC sp_addextendedproperty 
    @name = N'MS_Description', 
    @value = N'Unique identifier for each adjustment request', 
    @level0type = N'SCHEMA', @level0name = dbo, 
    @level1type = N'TABLE', @level1name = pelarasan,
    @level2type = N'COLUMN', @level2name = id;
GO

EXEC sp_addextendedproperty 
    @name = N'MS_Description', 
    @value = N'Building name and full address', 
    @level0type = N'SCHEMA', @level0name = dbo, 
    @level1type = N'TABLE', @level1name = pelarasan,
    @level2type = N'COLUMN', @level2name = nama_alamat;
GO

EXEC sp_addextendedproperty 
    @name = N'MS_Description', 
    @value = N'Type of service (Kutipan Sampah, Sapuan Jalan, etc.)', 
    @level0type = N'SCHEMA', @level0name = dbo, 
    @level1type = N'TABLE', @level1name = pelarasan,
    @level2type = N'COLUMN', @level2name = perkhidmatan;
GO

EXEC sp_addextendedproperty 
    @name = N'MS_Description', 
    @value = N'Original inventory type', 
    @level0type = N'SCHEMA', @level0name = dbo, 
    @level1type = N'TABLE', @level1name = pelarasan,
    @level2type = N'COLUMN', @level2name = inventori_asal;
GO

EXEC sp_addextendedproperty 
    @name = N'MS_Description', 
    @value = N'JSON string containing array of bilangan and kadar asal details', 
    @level0type = N'SCHEMA', @level0name = dbo, 
    @level1type = N'TABLE', @level1name = pelarasan,
    @level2type = N'COLUMN', @level2name = inventori_details;
GO

EXEC sp_addextendedproperty 
    @name = N'MS_Description', 
    @value = N'Calculated total from inventori details (sum of bilangan x kadar)', 
    @level0type = N'SCHEMA', @level0name = dbo, 
    @level1type = N'TABLE', @level1name = pelarasan,
    @level2type = N'COLUMN', @level2name = total_bilangan;
GO

EXEC sp_addextendedproperty 
    @name = N'MS_Description', 
    @value = N'Proposed date for adjustment implementation', 
    @level0type = N'SCHEMA', @level0name = dbo, 
    @level1type = N'TABLE', @level1name = pelarasan,
    @level2type = N'COLUMN', @level2name = tarikh_cadangan;
GO

EXEC sp_addextendedproperty 
    @name = N'MS_Description', 
    @value = N'Number of months to be adjusted', 
    @level0type = N'SCHEMA', @level0name = dbo, 
    @level1type = N'TABLE', @level1name = pelarasan,
    @level2type = N'COLUMN', @level2name = jumlah_bulan;
GO

EXEC sp_addextendedproperty 
    @name = N'MS_Description', 
    @value = N'Proposed adjustment amount in Malaysian Ringgit', 
    @level0type = N'SCHEMA', @level0name = dbo, 
    @level1type = N'TABLE', @level1name = pelarasan,
    @level2type = N'COLUMN', @level2name = jumlah_cadangan;
GO

EXEC sp_addextendedproperty 
    @name = N'MS_Description', 
    @value = N'Reason for the adjustment request', 
    @level0type = N'SCHEMA', @level0name = dbo, 
    @level1type = N'TABLE', @level1name = pelarasan,
    @level2type = N'COLUMN', @level2name = sebab_pemotongan;
GO

EXEC sp_addextendedproperty 
    @name = N'MS_Description', 
    @value = N'Additional reason details when Lain-Lain is selected', 
    @level0type = N'SCHEMA', @level0name = dbo, 
    @level1type = N'TABLE', @level1name = pelarasan,
    @level2type = N'COLUMN', @level2name = sebab_lain_text;
GO

EXEC sp_addextendedproperty 
    @name = N'MS_Description', 
    @value = N'Meeting decision and resolution details', 
    @level0type = N'SCHEMA', @level0name = dbo, 
    @level1type = N'TABLE', @level1name = pelarasan,
    @level2type = N'COLUMN', @level2name = keputusan_mesyuarat;
GO

EXEC sp_addextendedproperty 
    @name = N'MS_Description', 
    @value = N'Current status: Pending (awaiting action) or Completed (finished)', 
    @level0type = N'SCHEMA', @level0name = dbo, 
    @level1type = N'TABLE', @level1name = pelarasan,
    @level2type = N'COLUMN', @level2name = status;
GO

EXEC sp_addextendedproperty 
    @name = N'MS_Description', 
    @value = N'Date and time when adjustment request was registered', 
    @level0type = N'SCHEMA', @level0name = dbo, 
    @level1type = N'TABLE', @level1name = pelarasan,
    @level2type = N'COLUMN', @level2name = tarikh_daftar;
GO

EXEC sp_addextendedproperty 
    @name = N'MS_Description', 
    @value = N'Date and time when adjustment was completed', 
    @level0type = N'SCHEMA', @level0name = dbo, 
    @level1type = N'TABLE', @level1name = pelarasan,
    @level2type = N'COLUMN', @level2name = tarikh_selesai;
GO

-- Insert some sample data for testing (optional - remove if not needed)
INSERT INTO pelarasan (
    nama_alamat, 
    perkhidmatan, 
    inventori_asal, 
    inventori_details,
    total_bilangan,
    tarikh_cadangan, 
    jumlah_bulan, 
    jumlah_cadangan, 
    sebab_pemotongan, 
    keputusan_mesyuarat,
    status
) VALUES 
(
    'No. 123, Jalan Ampang, Taman Melawati, 53100 Kuala Lumpur', 
    'Permotongan Rumput', 
    'Luas Kawasan Rumput',
    '[{"bilangan": 100, "kadarAsal": 2.50}, {"bilangan": 50, "kadarAsal": 3.00}]',
    400.00,
    '2025-09-01', 
    3, 
    1200.00, 
    'Pembangunan Semula', 
    'Diluluskan oleh mesyuarat pada 21/08/2025. Permotongan rumput akan dihentikan sementara untuk projek pembangunan semula.',
    'Pending'
),
(
    'Blok A, Pangsapuri Seri Wangsa, Jalan Genting Klang, 53300 Kuala Lumpur', 
    'Kutipan Sampah', 
    'Unit Kediaman Berbilang Tingkat',
    '[{"bilangan": 200, "kadarAsal": 15.00}]',
    3000.00,
    '2025-08-25', 
    1, 
    3000.00, 
    'Dirobohkan/Tidak Wujud', 
    'Bangunan telah dirobohkan. Perkhidmatan kutipan sampah akan dihentikan bermula 25 Ogos 2025.',
    'Completed'
);
GO

-- Display success message
PRINT 'Pelarasan table created successfully!';
PRINT 'Sample data inserted for testing.';
PRINT 'Table structure:';

-- Show table structure
SELECT 
    COLUMN_NAME,
    DATA_TYPE,
    IS_NULLABLE,
    COLUMN_DEFAULT
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_NAME = 'pelarasan'
ORDER BY ORDINAL_POSITION;
GO

-- Show row count
SELECT COUNT(*) AS 'Total Records' FROM pelarasan;
GO
