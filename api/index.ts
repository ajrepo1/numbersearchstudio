import app from '../server';

export default function handler(req: any, res: any) {
  try {
    const forwardedUri = (req.headers['x-forwarded-uri'] || req.headers['x-original-url']) as string;
    
    if (forwardedUri) {
      req.url = forwardedUri;
    } else {
      let currentUrl = req.url || '';
      
      if (currentUrl === '/api' || currentUrl === '/api/' || currentUrl === '/' || currentUrl === '' || currentUrl.startsWith('/api?')) {
        if (req.query && req.query.path) {
          const pathParam = Array.isArray(req.query.path) ? req.query.path.join('/') : req.query.path;
          req.url = '/api/' + pathParam.replace(/^\//, '');
        }
      } else if (!currentUrl.startsWith('/api')) {
        req.url = '/api' + (currentUrl.startsWith('/') ? currentUrl : '/' + currentUrl);
      }
    }
  } catch (err) {
    console.warn('Error rewriting req.url in /api/index.ts:', err);
  }

  return app(req, res);
}

