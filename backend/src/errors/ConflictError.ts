import { HttpStatus } from '../constants/httpStatus';

export class ConflictError extends Error {
  statusCode: number;

  constructor(message: string) {
    super(message);
    this.statusCode = HttpStatus.Conflict;
    this.name = 'ConflictError';
  }
}

export default ConflictError;
