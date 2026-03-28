import { HttpStatus } from '../constants/httpStatus';

export class NotFoundError extends Error {
  statusCode: number;

  constructor(message: string) {
    super(message);
    this.statusCode = HttpStatus.NotFound;
    this.name = 'NotFoundError';
  }
}

export default NotFoundError;
