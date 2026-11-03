import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import authRoutes from './modules/auth/auth.routes';
import contactRoutes from './modules/contacts/contacts.routes';
import { errorHandler } from './shared/middleware/error-handler';
import { NotFoundError } from './shared/errors/custom-errors';

const app = express();

app.use(express.json());

app.get('/', (req: Request, res: Response) => {
  return res.send('OK');
});

app.use('/api/auth', authRoutes);

app.use('/api/contacts', contactRoutes);

app.use((req: Request, res: Response, next: NextFunction) => {
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`));
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
