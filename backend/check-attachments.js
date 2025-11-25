const fs = require('fs');
const db = require('./models');

async function checkAttachments() {
    try {
        console.log('Checking attachments in database...');
        const attachments = await db.attachment.findAll();
        
        let output = `Found ${attachments.length} attachments in the database:\n`;
        output += JSON.stringify(attachments, null, 2);
        
        console.log(output);
        fs.writeFileSync('attachment-check-results.txt', output);
        console.log('Results written to attachment-check-results.txt');
        
    } catch (error) {
        const errorMsg = 'Error checking attachments: ' + error;
        console.error(errorMsg);
        fs.writeFileSync('attachment-check-results.txt', errorMsg);
    }
}

checkAttachments();
