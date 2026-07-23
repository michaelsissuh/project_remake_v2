import dotenv from 'dotenv';
import SibApiV3Sdk from 'sib-api-v3-sdk';

dotenv.config();

console.log('Testing Brevo API Connection...\n');

// Check environment variables
console.log('Environment Check:');
console.log(`✓ BREVO_API_KEY exists: ${process.env.BREVO_API_KEY ? 'YES' : 'NO'}`);
console.log(`✓ FROM_EMAIL: ${process.env.FROM_EMAIL || 'NOT SET'}`);

if (!process.env.BREVO_API_KEY) {
  console.error('\n❌ BREVO_API_KEY is not set in .env file');
  process.exit(1);
}

// Test API Connection
console.log('\nAttempting to send test email...\n');

const defaultClient = SibApiV3Sdk.ApiClient.instance;
const apiKey = defaultClient.authentications['api-key'];
apiKey.apiKey = process.env.BREVO_API_KEY;

const transactionalEmailsApi = new SibApiV3Sdk.TransactionalEmailsApi();

const testEmail = new SibApiV3Sdk.SendSmtpEmail();
testEmail.subject = "Test Email from Brevo API";
testEmail.htmlContent = `
  <html>
    <body>
      <h2>Test Email</h2>
      <p>This is a test email to verify Brevo API connectivity.</p>
      <p>If you received this, the API is working correctly!</p>
    </body>
  </html>
`;
testEmail.sender = { 
  name: "Dean Office", 
  email: process.env.FROM_EMAIL || "noreply@deanoffice.com" 
};
testEmail.to = [{ email: process.env.FROM_EMAIL || "test@example.com" }];

transactionalEmailsApi.sendTransacEmail(testEmail)
  .then((data) => {
    console.log('✓ SUCCESS! Email sent successfully');
    console.log('Response:', data);
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ FAILED! Error details:');
    console.error('Message:', error.message);
    console.error('Status:', error.status);
    console.error('Response:', error.response);
    console.error('\nFull Error:', JSON.stringify(error, null, 2));
    process.exit(1);
  });
