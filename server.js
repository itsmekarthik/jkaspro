const express = require('express');
const sql = require('mssql');
const multer = require('multer');
const path = require('path');
const cors = require('cors');
const fs = require('fs');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname))); // Serve static files

// Root redirect to index-page.html
app.get('/', (req, res) => {
    res.redirect('/index.html');
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).send('OK');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Something broke!', error: err.message });
});

// Azure SQL Database configuration
const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_NAME,
  options: {
    encrypt: true,
    trustServerCertificate: false
  }
};

// Make sure uploads directory exists
if (!fs.existsSync('./uploads')){
  fs.mkdirSync('./uploads');
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: './uploads/',
  filename: function(req, file, cb) {
    cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10000000 } // 10MB limit
});

// Daily Work Form submission
app.post('/api/daily-work', upload.array('images', 9), async (req, res) => {
    try {
        // Log the incoming request
        // console.log('Received request:', {
        //     body: req.body,
        //     files: req.files
        // });

        console.log('Received data:', req.body.monitoringDate);

        
        
        // Extract data from request body
        // const {
        //     officerName,
        //     zone,
        //     parliament,
        //     monitoringDate,
        //     locationSearch,
        //     latitude,
        //     longitude,
        //     report,
        //     action
        // } = req.body;

        const officerName = String(req.body.officerName || '').trim();
        const zone = String(req.body.zone || '').trim();
        const parliament = String(req.body.parliament || '').trim();
        let monitoringDate = null;
        try {
            if (req.body.monitoringDate) {
                monitoringDate = req.body.monitoringDate;
                // Check if date is valid
                if (isNaN(monitoringDate.getTime())) {
                    throw new Error('Invalid date format');
                }

                //Validate date format
                const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
                if (!dateRegex.test(monitoringDate)) {
                    throw new Error('Invalid date format. Please use YYYY-MM-DD format.');
                }
            }
        } catch (dateError) {
            console.error('Date parsing error:', {
                receivedDate: req.body.monitoringDate,
                error: dateError.message
            });
            return res.status(400).json({
                success: false,
                message: 'Invalid date format. Please use YYYY-MM-DD format.',
                error: dateError.message
            });
        }

        const locationSearch = String(req.body.locationSearch || '').trim();
        const latitude = req.body.latitude ? parseFloat(req.body.latitude) : null;
        const longitude = req.body.longitude ? parseFloat(req.body.longitude) : null;
        const report = String(req.body.report || '').trim();
        const action = String(req.body.action || '').trim();



        // Log the extracted data
        console.log('Extracted data:', {
            officerName,
            zone,
            parliament,
            monitoringDate,
            locationSearch,
            latitude,
            longitude,
            report,
            action
        });

        // Validate required fields
        if (!officerName || !zone || !parliament || !monitoringDate || !report || !action) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields',
                fields: {
                    officerName: !!officerName,
                    zone: !!zone,
                    parliament: !!parliament,
                    monitoringDate: !!monitoringDate,
                    report: !!report,
                    action: !!action
                }
            });
        }

        // Get file paths of uploaded images
        const imagePaths = req.files ? req.files.map(file => file.path) : [];

        // Log the data being inserted
        console.log('Inserting data:', {
          officerName,
          zone,
          parliament,
          monitoringDate,
          locationSearch,
          latitude,
          longitude,
          report,
          action,
          imagePaths
        });

        // Log formatted date
        console.log('Formatted date:', monitoringDate.toISOString());

        // Log before database operation
        console.log('Attempting database insert');

        // Insert into database with explicit max lengths
        const pool = await sql.connect(config);
        const result = await pool.request()
            .input('officerName', sql.NVarChar(100), officerName)
            .input('zone', sql.NVarChar(50), zone)
            .input('parliament', sql.NVarChar(50), parliament)
            .input('monitoringDate', sql.Date, monitoringDate)
            .input('location', sql.NVarChar(500), locationSearch)
            .input('latitude', sql.Float, latitude)
            .input('longitude', sql.Float, longitude)
            .input('report', sql.NVarChar(sql.MAX), report)
            .input('action', sql.NVarChar(sql.MAX), action)
            .input('images', sql.NVarChar(sql.MAX), JSON.stringify(imagePaths))
            .query(`
                INSERT INTO DailyWork 
                (OfficerName, Zone, Parliament, MonitoringDate, Location, Latitude, Longitude, Report, Action, Images)
                VALUES 
                (@officerName, @zone, @parliament, @monitoringDate, @location, @latitude, @longitude, @report, @action, @images)
            `);

        res.json({ success: true, message: 'Daily work report submitted successfully' });
    } catch (err) {
        console.error('Detailed error:', {
            message: err.message,
            stack: err.stack,
            requestBody: req.body
        });
        res.status(500).json({ 
            success: false, 
            message: 'Error submitting report', 
            error: err.message,
            stack: err.stack
        });
    }
});

// Public Complaint Form submission
app.post('/api/public-complaint', upload.array('images', 9), async (req, res) => {
  try {
    const pool = await sql.connect(config);
    
    // Extract data from request body
    const {
      complainantName,
      complainantAddress,
      referenceNumber,
      email,
      phone,
      fax,
      complaintSource,
      complaintDate,
      receivedDate,
      complaintLocation,
      areaType,
      officerName,
      zone,
      parliament,
      monitoringDate,
      investigationReport,
      rootCause,
      actionTaken,
      followUpAction,
      latitude,
      longitude
    } = req.body;

    // Get file paths of uploaded images
    const imagePaths = req.files ? req.files.map(file => file.path) : [];

    // Insert into database
    const result = await pool.request()
      .input('complainantName', sql.NVarChar, complainantName)
      .input('complainantAddress', sql.NVarChar, complainantAddress)
      .input('referenceNumber', sql.NVarChar, referenceNumber)
      .input('email', sql.NVarChar, email)
      .input('phone', sql.NVarChar, phone)
      .input('fax', sql.NVarChar, fax)
      .input('complaintSource', sql.NVarChar, complaintSource)
      .input('complaintDate', sql.Date, complaintDate)
      .input('receivedDate', sql.Date, receivedDate)
      .input('complaintLocation', sql.NVarChar, complaintLocation)
      .input('latitude', sql.Float, parseFloat(latitude))
      .input('longitude', sql.Float, parseFloat(longitude))
      .input('areaType', sql.NVarChar, areaType)
      .input('officerName', sql.NVarChar, officerName)
      .input('zone', sql.NVarChar, zone)
      .input('parliament', sql.NVarChar, parliament)
      .input('monitoringDate', sql.Date, monitoringDate)
      .input('investigationReport', sql.NVarChar, investigationReport)
      .input('rootCause', sql.NVarChar, rootCause)
      .input('actionTaken', sql.NVarChar, actionTaken)
      .input('followUpAction', sql.NVarChar, followUpAction)
      .input('images', sql.NVarChar, JSON.stringify(imagePaths))
      .query(`
        INSERT INTO PublicComplaints 
        (ComplainantName, ComplainantAddress, ReferenceNumber, Email, Phone, Fax, 
        ComplaintSource, ComplaintDate, ReceivedDate, ComplaintLocation, Latitude, Longitude,
        AreaType, OfficerName, Zone, Parliament, MonitoringDate, InvestigationReport,
        RootCause, ActionTaken, FollowUpAction, Images)
        VALUES 
        (@complainantName, @complainantAddress, @referenceNumber, @email, @phone, @fax,
        @complaintSource, @complaintDate, @receivedDate, @complaintLocation, @latitude, @longitude,
        @areaType, @officerName, @zone, @parliament, @monitoringDate, @investigationReport,
        @rootCause, @actionTaken, @followUpAction, @images)
      `);

    res.json({ success: true, message: 'Complaint submitted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Error submitting complaint', error: err.message });
  }
});

// Error handling for uncaught exceptions
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Start server and reading port
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log('Application started successfully');
});