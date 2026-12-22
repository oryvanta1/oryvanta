import 'dotenv/config';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { connectDB } from '../config/db.js';

if (!stdin.isTTY) throw new Error('Run this command in an interactive terminal.');
const rl = createInterface({ input: stdin, output: stdout });
try {
  const email = (await rl.question('Existing customer email to promote: ')).trim().toLowerCase();
  if (!email || await rl.question('Type PROMOTE to grant administrator access: ') !== 'PROMOTE') {
    console.log('Cancelled.');
  } else {
    await connectDB();
    const account = await User.findOne({ email }).select('role isSuspended isEmailVerified').lean();
    if (!account) {
      console.log('No ORYVANTA account exists with that email. Register a customer account on the storefront first.');
      process.exitCode = 1;
    } else if (account.isSuspended) {
      console.log('This account is suspended. Administrator access was not granted.');
      process.exitCode = 1;
    } else if (!account.isEmailVerified) {
      console.log('Verify this email on ORYVANTA before granting administrator access.');
      process.exitCode = 1;
    } else if (account.role === 'admin') {
      console.log('This account is already an administrator. Sign out and sign in again.');
    } else if (account.role !== 'customer') {
      console.log('This account has role ' + account.role + '. Use a separate customer account for administrator access.');
      process.exitCode = 1;
    } else {
      const user = await User.findOneAndUpdate(
        { _id: account._id, role: 'customer', isSuspended: false, isEmailVerified: true },
        { role: 'admin' }, { new: true }
      );
      if (!user) throw new Error('Account changed during setup. Please retry.');
      console.log('Administrator role granted. Sign out and sign in again.');
    }
  }
} finally {
  rl.close();
  await mongoose.disconnect();
}
