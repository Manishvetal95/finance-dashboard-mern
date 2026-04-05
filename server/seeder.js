require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Record = require('./models/Record');

const importData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for Seeding...');

    // Find the first registered user to assign the records to
    const user = await User.findOne();
    
    if (!user) {
      console.error('ERROR: No users found. Please register an account on the frontend first!');
      process.exit(1);
    }

    const expenseCategories = ['Server Costs', 'Software Subscriptions', 'Marketing', 'Office Supplies', 'Legal Fees'];
    const incomeCategories = ['Consulting Services', 'Product Sales', 'Retainer Fee', 'Investment Return'];
    
    const sampleRecords = [];

    // Generate 30 random records from the last 90 days
    for (let i = 0; i < 30; i++) {
      const isIncome = Math.random() > 0.6; // 40% chance of income
      const type = isIncome ? 'income' : 'expense';
      const categoryArray = isIncome ? incomeCategories : expenseCategories;
      
      const category = categoryArray[Math.floor(Math.random() * categoryArray.length)];
      
      // Random amount between 100 and 5000
      let amount = Math.floor(Math.random() * 4900) + 100;
      if (isIncome) amount += 2000; // Boost income significantly

      // Random date within the last 90 days
      const dateOffset = Math.floor(Math.random() * 90) * 24 * 60 * 60 * 1000;
      const date = new Date(Date.now() - dateOffset);

      sampleRecords.push({
        amount,
        type,
        category,
        date,
        notes: `Auto-generated seed data for ${category}`,
        createdBy: user._id, 
        isDeleted: false
      });
    }

    // Insert into database
    await Record.insertMany(sampleRecords);

    console.log('SUCCESS: 30 new random records injected into your database!');
    process.exit();
  } catch (error) {
    console.error(`ERROR: ${error}`);
    process.exit(1);
  }
};

importData();
