import { HttpStatus } from '../constants/httpStatus';

export class BadRequestError extends Error {
  statusCode: number;

  constructor(message: string) {
    super(message);
    this.statusCode = HttpStatus.BadRequest;
    this.name = 'BadRequestError';
  }
}

export default BadRequestError;
