const { Client } = require('pg');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

async function main() {
    const args = process.argv.slice(2);
    if (args.length !== 3) {
        console.error('Usage: npm run create-admin -- <Name> <Email> <Password>');
        console.error('Example: npm run create-admin -- "John Doe" "john@realnest.in" "SecurePassword123"');
        process.exit(1);
    }

    const [name, email, password] = args;

    let connectionString = process.env.DATABASE_URL;

    // Try loading from ../.env if not provided in environment
    if (!connectionString) {
        try {
            const fs = require('fs');
            const path = require('path');
            const envPath = path.resolve(__dirname, '../.env');
            if (fs.existsSync(envPath)) {
                const envContent = fs.readFileSync(envPath, 'utf8');
                const match = envContent.match(/^DATABASE_URL=(.+)$/m);
                if (match) {
                    connectionString = match[1].trim();
                }
            }
        } catch (e) {
            // ignore
        }
    }

    if (!connectionString) {
        connectionString = 'postgres://realnest:realnest@localhost:5432/realnest';
    }

    // Convert JDBC URL format if present: jdbc:postgresql:// -> postgresql://
    if (connectionString.startsWith('jdbc:postgresql://')) {
        connectionString = connectionString.replace('jdbc:postgresql://', 'postgresql://');
    }

    // Handle SSL options for cloud DBs (e.g. Neon)
    const isCloudDb = connectionString.includes('neon.tech') || connectionString.includes('sslmode=require');
    const client = new Client({
        connectionString,
        ssl: isCloudDb ? { rejectUnauthorized: false } : false
    });

    try {
        await client.connect();
        
        // Hash password with BCrypt using standard Spring Security strength (10)
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);
        const id = uuidv4();

        // Insert new admin user
        const query = `
            INSERT INTO users (id, name, email, password_hash, role, status, created_at, updated_at) 
            VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
        `;
        
        await client.query(query, [id, name, email.toLowerCase(), hash, 'ADMIN', 'ACTIVE']);

        console.log(`\n✅ Successfully created admin user!`);
        console.log(`Name:  ${name}`);
        console.log(`Email: ${email.toLowerCase()}`);
        console.log(`\nYou can now log in using this email and the provided password.\n`);

    } catch (err) {
        if (err.code === '23505') {
            console.error(`\n❌ Error: A user with the email '${email}' already exists.\n`);
        } else {
            console.error(`\n❌ Error creating admin user:`, err.message || err, `\n`);
        }
    } finally {
        await client.end();
    }
}

main();
