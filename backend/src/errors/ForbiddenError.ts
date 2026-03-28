import { HttpStatus } from '../constants/httpStatus';

export class ForbiddenError extends Error {
  statusCode: number;

  constructor(message: string) {
    super(message);
    this.statusCode = HttpStatus.Forbidden;
    this.name = 'ForbiddenError';
  }
}

export default ForbiddenError;
