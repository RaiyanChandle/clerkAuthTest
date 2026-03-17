import { clerkMiddleware, requireAuth as clerkRequireAuth } from '@clerk/express';

// Expose a custom authentication middleware
export const customRequireAuth = (req, res, next) => {
  // Verify via Clerk's requireAuth
  clerkRequireAuth()(req, res, (err) => {
    if (err) {
      return res.status(err.status || 401).json({ 
        error: "Unauthorized access", 
        details: err.message 
      });
    }

    const authObject = req.auth();

    // Ensure userId is present in the request (injected by Clerk)
    if (!authObject || !authObject.userId) {
      return res.status(401).json({ error: "No user ID attached to session" });
    }

    // Attach userId to req directly for convenience in routes
    req.userId = authObject.userId;

    next();
  });
};