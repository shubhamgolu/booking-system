export const logger = {
  info: (message, data = {}) => {
    console.log(`[INFO] ${message}`, data);
    // Store in localStorage for debugging
    storeLog('info', message, data);
  },
  
  error: (message, error = {}) => {
    console.error(`[ERROR] ${message}`, error);
    storeLog('error', message, error);
  },
  
  warn: (message, data = {}) => {
    console.warn(`[WARN] ${message}`, data);
    storeLog('warn', message, data);
  },
  
  debug: (message, data = {}) => {
    if (process.env.NODE_ENV === 'development') {
      console.debug(`[DEBUG] ${message}`, data);
    }
  }
};

const storeLog = (level, message, data) => {
  const logs = JSON.parse(localStorage.getItem('app_logs') || '[]');
  logs.push({
    level,
    message,
    data,
    timestamp: new Date().toISOString()
  });
  
  // Keep last 100 logs only
  if (logs.length > 100) logs.shift();
  localStorage.setItem('app_logs', JSON.stringify(logs));
};