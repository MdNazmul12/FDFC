import connectToDatabase from './lib/mongodb';
import User from './models/User';

async function seed() {
  try {
    await connectToDatabase();
    
    const existingUser = await User.findOne({ email: 'admin@duetracker.app' });
    if (!existingUser) {
      await User.create({
        name: 'Admin User',
        email: 'admin@duetracker.app',
        password: 'admin123',
        role: 'admin'
      });
      console.log('Default admin user created successfully!');
    } else {
      console.log('Admin user already exists.');
    }
    process.exit(0);
  } catch (error) {
    console.error('Error seeding user:', error);
    process.exit(1);
  }
}

seed();
