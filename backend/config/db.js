import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';

let isMongoConnected = false;
const dataDir = path.join(process.cwd(), 'data');

export const connectDB = async () => {
  try {
    const connUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/skillgap_ai';
    
    // Set connection timeout to 3 seconds for quick fallback
    mongoose.set('strictQuery', false);
    const conn = await mongoose.connect(connUri, {
      serverSelectionTimeoutMS: 3000,
    });
    
    console.log(`\x1b[32m[MongoDB] Database connected: ${conn.connection.host}\x1b[0m`);
    isMongoConnected = true;
  } catch (error) {
    console.log('\x1b[33m[Database] MongoDB not available. Falling back to local JSON file storage.\x1b[0m');
    isMongoConnected = false;
    
    // Ensure the data directory exists for JSON storage fallback
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  }
};

export const getDbStatus = () => {
  return isMongoConnected;
};

// JSON Database Helper for Fallback storage
export const jsonDb = {
  readTable: (tableName) => {
    const filePath = path.join(dataDir, `${tableName}.json`);
    if (!fs.existsSync(filePath)) {
      return [];
    }
    try {
      const data = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(data);
    } catch (err) {
      console.error(`Error reading ${tableName} from disk`, err);
      return [];
    }
  },
  
  writeTable: (tableName, data) => {
    const filePath = path.join(dataDir, `${tableName}.json`);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    try {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
      return true;
    } catch (err) {
      console.error(`Error writing ${tableName} to disk`, err);
      return false;
    }
  }
};
