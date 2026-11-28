import { Response } from './response.js';

/** Error terkontrol dengan kode + status HTTP. Padanan App\Core\HttpException. */
export class HttpException extends Error {
  constructor(statusCode, errorCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
  }

  toResponse() {
    return Response.error(this.errorCode, this.message, this.statusCode);
  }
}
