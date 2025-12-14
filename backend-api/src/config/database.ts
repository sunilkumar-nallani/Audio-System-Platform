import fs from 'fs';
import path from 'path';
import { logger } from '../utils/logger';

// Simple JSON file-based storage for demo
const dbPath = path.join(__dirname, '../../data');
const usersFile = path.join(dbPath, 'users.json');
const enterprisesFile = path.join(dbPath, 'enterprises.json');
const enterpriseUsersFile = path.join(dbPath, 'enterprise_users.json');
const audioFilesFile = path.join(dbPath, 'audio_files.json');
const otpFile = path.join(dbPath, 'otp_verifications.json');

// Ensure data directory exists
if (!fs.existsSync(dbPath)) {
  fs.mkdirSync(dbPath, { recursive: true });
}

// Initialize files if they don't exist
const initFiles = () => {
  if (!fs.existsSync(usersFile)) fs.writeFileSync(usersFile, '[]');
  if (!fs.existsSync(enterprisesFile)) fs.writeFileSync(enterprisesFile, '[]');
  if (!fs.existsSync(enterpriseUsersFile)) fs.writeFileSync(enterpriseUsersFile, '[]');
  if (!fs.existsSync(audioFilesFile)) fs.writeFileSync(audioFilesFile, '[]');
  if (!fs.existsSync(otpFile)) fs.writeFileSync(otpFile, '[]');
};

initFiles();

// Helper functions
const readData = (file: string) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return [];
  }
};

const writeData = (file: string, data: any[]) => {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
};

const generateId = () => Math.random().toString(36).substr(2, 9);

// Mock pool interface for compatibility
export const pool = {
  query: async (sql: string, params: any[] = []) => {
    try {
      const sqlLower = sql.toLowerCase().trim();

      if (sqlLower.includes('select') && sqlLower.includes('users')) {
        const users = readData(usersFile);
        if (sqlLower.includes('where email =')) {
          const user = users.find((u: any) => u.email === params[0]);
          return { rows: user ? [user] : [] };
        }
        if (sqlLower.includes('where id =')) {
          const user = users.find((u: any) => u.id === params[0]);
          return { rows: user ? [user] : [] };
        }
        return { rows: users };
      }

      if (sqlLower.includes('enterprises')) {
        const enterprises = readData(enterprisesFile);

        if (sqlLower.includes('insert into enterprises')) {
          const newEnterprise = {
            id: generateId(),
            name: params[0],
            contact_email: params[1],
            contact_phone: params[2],
            subscription_tier: params[3] || 'basic',
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          enterprises.push(newEnterprise);
          writeData(enterprisesFile, enterprises);
          return { rows: [newEnterprise] };
        }

        if (sqlLower.includes('select')) {
          return { rows: enterprises };
        }
      }

      if (sqlLower.includes('enterprise_users')) {
        const enterpriseUsers = readData(enterpriseUsersFile);

        if (sqlLower.includes('insert into enterprise_users')) {
          logger.info('Creating enterprise user with params:', params);
          const newUser = {
            id: generateId(),
            enterprise_id: params[0],
            email: params[1],
            password_hash: params[2],
            role: params[3] || 'admin',
            permissions: [],
            is_active: true,
            created_at: new Date().toISOString()
          };
          logger.info('Created user:', newUser);
          enterpriseUsers.push(newUser);
          writeData(enterpriseUsersFile, enterpriseUsers);
          return { rows: [newUser] };
        }

        if (sqlLower.includes('select') && sqlLower.includes('join enterprises')) {
          const enterprises = readData(enterprisesFile);
          const user = enterpriseUsers.find((u: any) => u.email === params[0] && u.is_active);
          if (user) {
            const enterprise = enterprises.find((e: any) => e.id === user.enterprise_id);
            if (enterprise && enterprise.is_active) {
              return {
                rows: [{
                  id: user.id,
                  email: user.email,
                  password_hash: user.password_hash,
                  role: user.role,
                  enterprise_id: user.enterprise_id,
                  enterprise_name: enterprise.name
                }]
              };
            }
          }
          return { rows: [] };
        }

        if (sqlLower.includes('select')) {
          return { rows: enterpriseUsers };
        }
      }

      if (sqlLower.includes('insert into users')) {
        const users = readData(usersFile);
        const newUser = {
          id: generateId(),
          email: params[0],
          phone: params[1],
          google_id: params[2],
          is_verified: params[3] || false,
          id_proof_status: 'pending',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        users.push(newUser);
        writeData(usersFile, users);
        return { rows: [newUser] };
      }

      if (sqlLower.includes('update users')) {
        const users = readData(usersFile);
        const userIndex = users.findIndex((u: any) => u.phone === params[params.length - 1]);
        if (userIndex !== -1) {
          users[userIndex].is_verified = true;
          users[userIndex].updated_at = new Date().toISOString();
          writeData(usersFile, users);
          return { rows: [users[userIndex]] };
        }
        return { rows: [] };
      }

      if (sqlLower.includes('otp_verifications')) {
        const otps = readData(otpFile);

        if (sqlLower.includes('insert')) {
          const newOtp = {
            id: generateId(),
            phone: params[0],
            otp: params[1],
            expires_at: params[2],
            is_used: false,
            created_at: new Date().toISOString()
          };
          otps.push(newOtp);
          writeData(otpFile, otps);
          return { rows: [newOtp] };
        }

        if (sqlLower.includes('select')) {
          // For demo, accept any 6-digit OTP
          if (params[1] && params[1].length === 6 && /^\d+$/.test(params[1])) {
            const demoOtp = {
              id: generateId(),
              phone: params[0],
              otp: params[1],
              expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
              is_used: false,
              created_at: new Date().toISOString()
            };
            return { rows: [demoOtp] };
          }
          return { rows: [] };
        }

        if (sqlLower.includes('update')) {
          const otpIndex = otps.findIndex((o: any) => o.id === params[0]);
          if (otpIndex !== -1) {
            otps[otpIndex].is_used = true;
            writeData(otpFile, otps);
          }
          return { rows: [] };
        }
      }

      // Default response for other queries
      return { rows: [] };

    } catch (error) {
      logger.error('Database query error:', error);
      throw error;
    }
  }
};

export const initializeDatabase = async () => {
  logger.info('✅ JSON file database initialized successfully');
};