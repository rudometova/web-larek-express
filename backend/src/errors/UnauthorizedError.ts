import { HttpStatus } from '../constants/httpStatus';

export class UnauthorizedError extends Error {
  statusCode: number;

  constructor(message: string) {
    super(message);
    this.statusCode = HttpStatus.Unauthorized;
    this.name = 'UnauthorizedError';
  }
}

export default UnauthorizedError;
