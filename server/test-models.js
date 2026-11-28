require('dns').setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();
const mongoose = require('mongoose');
const Organisation = require('./models/Organisation');

mongoose
  .connect(process.env.MONGODB_URI)
  .then(async () => {
    const org = await Organisation.create({ name: 'Test Hostel', type: 'hostel', floors: 2, rooms: 4 });
    console.log('Saved:', org.name, org._id.toString());
    await Organisation.deleteMany({ name: 'Test Hostel' });
    console.log('Test data removed');
    process.exit(0);
  })
  .catch((e) => {
    console.error('Failed:', e.message);
    process.exit(1);
  });
