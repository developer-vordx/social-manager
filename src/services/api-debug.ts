// Temporary debugging wrapper
let callCounter: Record<string, number> = {};

export const logApiCall = (url: string, method: string = 'GET') => {
  const key = `${method} ${url}`;
  callCounter[key] = (callCounter[key] || 0) + 1;
  
  console.log(`
    🌐 API CALL #${callCounter[key]}
    📍 ${method} ${url}
    🕒 ${new Date().toISOString()}
    ${callCounter[key] > 1 ? '⚠️  DUPLICATE CALL!' : '✅ First call'}
  `);
  
  // Reset counter after 5 seconds to track duplicates
  setTimeout(() => {
    if (callCounter[key]) callCounter[key] = 0;
  }, 5000);
};

export const getCallStats = () => {
  return Object.entries(callCounter)
    .filter(([, count]) => count > 1)
    .map(([endpoint, count]) => `${endpoint}: ${count} calls`);
};
