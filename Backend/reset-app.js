const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Application = require('./models/Application');
const Document = require('./models/Document');

dotenv.config();

const resetData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/estem_admission');
    console.log('Connected to DB');

    // Delete all applications (for local test, since only the user is testing)
    await Application.deleteMany({});
    console.log('Deleted all applications');

    // Delete all documents (since we are resetting)
    await Document.deleteMany({});
    console.log('Deleted all documents');

    console.log('Success');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

resetData();
