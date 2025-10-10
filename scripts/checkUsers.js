require('dotenv').config();
const { MongoClient } = require('mongodb');

async function checkUsers() {
  const uri = process.env.MONGODB_URI;
  console.log('MongoDB URI:', uri ? 'Set' : 'Not set');
  
  if (!uri) {
    console.log('MONGODB_URI is not set in environment variables');
    return;
  }

  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db();
    const users = await db.collection('user').find({}).toArray();
    
    console.log('Users in database:');
    users.forEach(user => {
      console.log({
        id: user.id,
        email: user.email,
        name: user.name,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt
      });
    });
    
    console.log(`Total users: ${users.length}`);
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await client.close();
  }
}

checkUsers();