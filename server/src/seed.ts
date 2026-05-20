import mongoose from 'mongoose';
import { Pipeline } from './models';
import dotenv from 'dotenv';

dotenv.config();

const samplePipelines = [
  {
    name: 'Frontend React Build',
    repository: 'github.com/org/react-app',
    language: 'node',
    steps: [
      { name: 'Install', command: 'npm install' },
      { name: 'Build', command: 'npm run build' }
    ],
    envVars: [{ key: 'NODE_ENV', value: 'production' }]
  },
  {
    name: 'Python ML Training',
    repository: 'github.com/org/ml-model',
    language: 'python',
    steps: [
      { name: 'Install', command: 'pip install pandas scikit-learn' },
      { name: 'Train', command: 'python train.py' }
    ],
    envVars: []
  },
  {
    name: 'Frontend Build (Dependency Error)',
    repository: 'github.com/org/react-app-broken',
    language: 'node',
    steps: [
      { name: 'Install', command: 'if [ $((RANDOM % 2)) -eq 0 ]; then echo "npm ERR! code ERESOLVE" && exit 1; else echo "Packages installed successfully" && exit 0; fi' }
    ],
    envVars: []
  },
  {
    name: 'Flaky Test Simulation',
    repository: 'github.com/org/flaky-app',
    language: 'node',
    steps: [
      { name: 'Test', command: 'if [ $((RANDOM % 2)) -eq 0 ]; then echo "Randomised test failed, check seed 12345" && exit 1; else echo "Test passed on retry 2" && exit 0; fi' }
    ],
    envVars: []
  },
  {
    name: 'Network Error Simulation',
    repository: 'github.com/org/network-app',
    language: 'node',
    steps: [
      { name: 'Fetch', command: 'if [ $((RANDOM % 2)) -eq 0 ]; then echo "ECONNREFUSED: Connection refused by 127.0.0.1:5432" && exit 1; else echo "Connected successfully" && exit 0; fi' }
    ],
    envVars: []
  }
];

mongoose.connect(process.env.MONGODB_URI || 'mongodb://admin:password@localhost:27017/devops?authSource=admin')
  .then(async () => {
    console.log('Connected to MongoDB');
    await Pipeline.deleteMany({});
    await Pipeline.insertMany(samplePipelines);
    console.log('Sample pipelines inserted');
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
