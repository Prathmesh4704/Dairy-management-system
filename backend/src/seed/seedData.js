const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const path = require('path');
const dns = require('dns');

// Set public DNS servers to resolve MongoDB Atlas SRV records
dns.setServers(['8.8.8.8', '1.1.1.1']);

// Load env vars
dotenv.config({ path: path.join(__dirname, '../../.env') });

// Import models
const User = require('../models/User');
const Farm = require('../models/Farm');
const Branch = require('../models/Branch');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const Farmer = require('../models/Farmer');
const Employee = require('../models/Employee');
const MilkCollection = require('../models/MilkCollection');
const Order = require('../models/Order');
const Delivery = require('../models/Delivery');

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/dairy-management';
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected for seeding...');

    // Clear existing data
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Farm.deleteMany({});
    await Branch.deleteMany({});
    await Product.deleteMany({});
    await Customer.deleteMany({});
    await Farmer.deleteMany({});
    await Employee.deleteMany({});
    await MilkCollection.deleteMany({});
    await Order.deleteMany({});
    await Delivery.deleteMany({});

    // --- Seed Admin User ---
    console.log('Creating admin user...');
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@dairy.com',
      password: 'admin123',
      role: 'admin',
      phone: '+91-9876543210',
    });

    // --- Seed Branch Manager ---
    console.log('Creating branch manager...');
    const manager = await User.create({
      name: 'Rajesh Kumar',
      email: 'manager@dairy.com',
      password: 'manager123',
      role: 'branch_manager',
      phone: '+91-9876543211',
    });

    // --- Seed Employee User ---
    console.log('Creating employee user...');
    const employee = await User.create({
      name: 'Suresh Patel',
      email: 'employee@dairy.com',
      password: 'employee123',
      role: 'employee',
      phone: '+91-9876543212',
    });

    // --- Seed Farmer User ---
    console.log('Creating farmer user...');
    const farmerUser = await User.create({
      name: 'Ramesh Sharma',
      email: 'farmer@dairy.com',
      password: 'farmer123',
      role: 'farmer',
      phone: '+91-9876543213',
    });

    // --- Seed Customer User ---
    console.log('Creating customer user...');
    const customerUser = await User.create({
      name: 'Amit Singh',
      email: 'customer@dairy.com',
      password: 'customer123',
      role: 'customer',
      phone: '+91-9876543214',
    });

    const customer = await Customer.create({
      name: customerUser.name,
      email: customerUser.email,
      phone: customerUser.phone,
      userId: customerUser._id,
      customerType: 'individual',
      address: { street: '12 Market Rd', city: 'Anand', state: 'Gujarat', zipCode: '388001' },
    });
    console.log('Creating customer record for orders...');

    // --- Seed Farm ---
    console.log('Creating farm...');
    const farm = await Farm.create({
      name: 'Green Valley Dairy Farm',
      address: {
        street: '123 Farm Road',
        city: 'Anand',
        state: 'Gujarat',
        zipCode: '388001',
        country: 'India',
      },
      establishedDate: new Date('2020-01-15'),
      owner: admin._id,
      description: 'Premium dairy farm specializing in A2 milk production',
    });

    // --- Seed Branches ---
    console.log('Creating branches...');
    const mainBranch = await Branch.create({
      farmId: farm._id,
      name: 'Main Branch - Anand',
      managerId: manager._id,
      address: {
        street: '123 Farm Road',
        city: 'Anand',
        state: 'Gujarat',
        zipCode: '388001',
      },
      capacityAnimals: 200,
      contactPhone: '+91-2692-123456',
    });

    const secondBranch = await Branch.create({
      farmId: farm._id,
      name: 'Satellite Branch - Nadiad',
      address: {
        street: '45 Dairy Lane',
        city: 'Nadiad',
        state: 'Gujarat',
        zipCode: '387001',
      },
      capacityAnimals: 100,
      contactPhone: '+91-268-654321',
    });

    console.log('Creating employees...');
    const empRecord = await Employee.create({
      branchId: mainBranch._id,
      userId: employee._id,
      firstName: 'Suresh',
      lastName: 'Patel',
      phone: employee.phone,
      email: employee.email,
      position: 'Milk Collector',
      department: 'Operations',
      salary: 18000,
      status: 'active',
    });

    await Employee.create({
      branchId: mainBranch._id,
      userId: manager._id,
      firstName: 'Rajesh',
      lastName: 'Kumar',
      phone: manager.phone,
      email: manager.email,
      position: 'Branch Manager',
      department: 'Management',
      salary: 45000,
      status: 'active',
    });

    console.log('Creating farmer...');
    const farmer = await Farmer.create({
      branchId: mainBranch._id,
      userId: farmerUser._id,
      name: farmerUser.name,
      phone: farmerUser.phone,
      email: farmerUser.email,
      status: 'active',
    });

    // --- Seed Products ---
    console.log('Creating products...');
    const products = await Product.insertMany([
      {
        name: 'Full Cream Milk',
        category: 'milk',
        unit: 'liter',
        basePrice: 50,
        sellingPrice: 60,
        stock: 500,
        minStockLevel: 50,
        description: 'Fresh full cream milk with 6% fat content',
        shelfLife: 2,
      },
      {
        name: 'Toned Milk',
        category: 'milk',
        unit: 'liter',
        basePrice: 40,
        sellingPrice: 48,
        stock: 300,
        minStockLevel: 40,
        description: 'Toned milk with 3% fat content',
        shelfLife: 2,
      },
      {
        name: 'Fresh Curd',
        category: 'curd',
        unit: 'kg',
        basePrice: 55,
        sellingPrice: 70,
        stock: 100,
        minStockLevel: 20,
        description: 'Naturally set fresh curd',
        shelfLife: 5,
      },
      {
        name: 'Desi Ghee',
        category: 'ghee',
        unit: 'kg',
        basePrice: 450,
        sellingPrice: 550,
        stock: 50,
        minStockLevel: 10,
        description: 'Pure A2 cow ghee made from traditional bilona method',
        shelfLife: 180,
      },
      {
        name: 'Fresh Butter',
        category: 'butter',
        unit: 'kg',
        basePrice: 350,
        sellingPrice: 420,
        stock: 30,
        minStockLevel: 10,
        description: 'Freshly churned white butter',
        shelfLife: 15,
      },
      {
        name: 'Fresh Paneer',
        category: 'paneer',
        unit: 'kg',
        basePrice: 280,
        sellingPrice: 350,
        stock: 40,
        minStockLevel: 10,
        description: 'Fresh soft paneer',
        shelfLife: 5,
      },
      {
        name: 'Buttermilk',
        category: 'buttermilk',
        unit: 'liter',
        basePrice: 20,
        sellingPrice: 30,
        stock: 200,
        minStockLevel: 30,
        description: 'Traditional masala buttermilk',
        shelfLife: 2,
      },
      {
        name: 'Fresh Cream',
        category: 'cream',
        unit: 'kg',
        basePrice: 250,
        sellingPrice: 320,
        stock: 25,
        minStockLevel: 5,
        description: 'Fresh cream with 25% fat',
        shelfLife: 7,
      },
    ]);

    console.log('Creating sample milk collections (last 7 days)...');
    const milkProduct = products.find((p) => p.name === 'Full Cream Milk');
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(8, 0, 0, 0);
      const liters = 80 + Math.floor(Math.random() * 40);
      await MilkCollection.create({
        farmerId: farmer._id,
        branchId: mainBranch._id,
        session: 'morning',
        collectionDate: d,
        quantityLiters: liters,
        fatPercentage: 4 + Math.random(),
        snfPercentage: 8.5,
        ratePerLiter: 45,
        collectedBy: employee._id,
      });
    }

    console.log('Creating sample order and delivery...');
    const order = await Order.create({
      customerId: customer._id,
      items: [
        {
          product: milkProduct._id,
          quantity: 2,
          unitPrice: milkProduct.sellingPrice,
          totalPrice: milkProduct.sellingPrice * 2,
        },
      ],
      totalAmount: milkProduct.sellingPrice * 2,
      discount: 0,
      netAmount: milkProduct.sellingPrice * 2,
      status: 'confirmed',
      paymentMethod: 'cash',
      createdBy: admin._id,
    });

    await Delivery.create({
      orderId: order._id,
      customerId: customer._id,
      driverId: empRecord._id,
      scheduledDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      status: 'scheduled',
      deliveryAddress: customer.address,
    });

    console.log('\n✅ Seed data created successfully!\n');
    console.log('--- Login Credentials ---');
    console.log('Admin:    admin@dairy.com / admin123');
    console.log('Manager:  manager@dairy.com / manager123');
    console.log('Employee: employee@dairy.com / employee123');
    console.log('Farmer:   farmer@dairy.com / farmer123');
    console.log('Customer: customer@dairy.com / customer123');
    console.log('\n--- Created ---');
    console.log(`Users: 5`);
    console.log(`Farms: 1 (${farm.name})`);
    console.log(`Branches: 2`);
    console.log(`Products: ${products.length}`);
    console.log('Customers: 1 | Farmers: 1 | Employees: 2');
    console.log('Milk collections: 7 days | Sample order + delivery: 1');
    console.log('');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedData();
