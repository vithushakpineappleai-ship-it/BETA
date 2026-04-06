const fs = require('fs');
const path = require('path');

// Ensure logs directory exists
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const logAction = (userId, action, resource, details = {}) => {
  const logEntry = {
    timestamp: new Date().toISOString(),
    userId: userId || 'anonymous',
    action,
    resource,
    details,
    ip: details.ip || 'unknown',
    userAgent: details.userAgent || 'unknown'
  };

  const logMessage = JSON.stringify(logEntry) + '\n';
  
  // Write to file
  fs.appendFileSync(
    path.join(logsDir, 'admin-actions.log'),
    logMessage
  );

  // Also log to console in development
  if (process.env.NODE_ENV === 'development') {
    console.log(`[AUDIT] ${action} on ${resource} by ${userId || 'anonymous'}`);
  }
};

// Middleware to log admin actions
const auditLogger = (action, resource) => {
  return (req, res, next) => {
    const originalSend = res.send;
    
    res.send = function(data) {
      // Log after response is sent
      setImmediate(() => {
        logAction(
          req.user?._id,
          action,
          resource,
          {
            method: req.method,
            url: req.originalUrl,
            statusCode: res.statusCode,
            ip: req.ip || req.connection?.remoteAddress || req.socket?.remoteAddress || 'unknown',
            userAgent: (req.headers && req.headers['user-agent']) || 'unknown'
          }
        );
      });
      
      originalSend.call(this, data);
    };
    
    next();
  };
};

module.exports = {
  logAction,
  auditLogger
};