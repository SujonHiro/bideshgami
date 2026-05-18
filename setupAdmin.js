const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./src/model/User');
const Admin = require('./src/model/Admin');

// Load environment variables
dotenv.config();

// --- Configuration ---
// It's recommended to move these to your .env file for better security
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'password';
const ADMIN_NAME = 'Default Admin';
// ---------------------

const setupAdmin = async () => {
  const dbURI = process.env.MONGODB_URI;
  if (!dbURI) {
    console.error('Error: MONGODB_URI is not defined in your .env file.');
    process.exit(1);
  }

  try {
    await mongoose.connect(dbURI);
    console.log('Database connection successful.');

    // Check if an admin user already exists
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      console.log('Admin user already exists. Exiting setup script.');
      return;
    }

    console.log('No admin user found. Creating a new one...');

    // Use a session for a transaction to ensure both documents are created or neither are.
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // Create the Admin profile
      const adminProfile = new Admin({
        name: ADMIN_NAME,
      });

      // Create the User document
      const adminUser = new User({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD, // The password will be hashed by the pre-save hook in the User model
        role: 'admin',
        profileType: 'Admin',
        profile: adminProfile._id,
      });

      // Link the profile back to the user
      adminProfile.user = adminUser._id;

      await adminProfile.save({ session });
      await adminUser.save({ session });

      await session.commitTransaction();
      console.log('-----------------------------------');
      console.log('Admin user created successfully!');
      console.log(`Email: ${ADMIN_EMAIL}`);
      console.log(`Password: ${ADMIN_PASSWORD}`);
      console.log('-----------------------------------');

    } catch (transactionError) {
      await session.abortTransaction();
      throw transactionError; // Rethrow to be caught by the outer catch block
    } finally {
      session.endSession();
    }

  } catch (error) {
    console.error('An error occurred during the admin setup script:', error);
  } finally {
    // Ensure the database connection is closed
    await mongoose.disconnect();
    console.log('Database connection closed.');
  }
};

// Run the setup function
setupAdmin();
