const sql = require('mssql');

const connectionStrings = [
    {
        name: 'Connection String - Windows Auth',
        connectionString: 'Server=DESKTOP-P1RHJST\\SQLEXPRESS;Database=JKAS;Trusted_Connection=true;TrustServerCertificate=true;'
    },
    {
        name: 'Connection String - SQL Auth',
        connectionString: 'Server=DESKTOP-P1RHJST\\SQLEXPRESS;Database=JKAS;User Id=sa;Password=P@ssw0rd;TrustServerCertificate=true;'
    },
    {
        name: 'Connection String - With Port',
        connectionString: 'Server=DESKTOP-P1RHJST,1433;Database=JKAS;User Id=sa;Password=P@ssw0rd;TrustServerCertificate=true;'
    }
];

async function testConnectionStrings() {
    for (const { name, connectionString } of connectionStrings) {
        try {
            console.log(`\nTesting: ${name}`);
            await sql.connect(connectionString);
            console.log(`✅ ${name}: SUCCESS`);
            
            const result = await sql.query('SELECT @@VERSION as version');
            console.log(`   Query test: ${result.recordset[0].version.substring(0, 50)}...`);
            
            await sql.close();
        } catch (err) {
            console.log(`❌ ${name}: FAILED`);
            console.log(`   Error: ${err.message}`);
        }
    }
}

testConnectionStrings();